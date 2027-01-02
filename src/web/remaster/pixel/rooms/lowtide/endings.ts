/** Places that only exist once an evening in Slack Harbor has gone wrong. All of them are 320 by 136. */
import { Paint, S, STUFF, type Stuff, chance, cloud, rough } from '../../paint.ts';
import { type Live, drift } from '../../live.ts';
import { type Art, type Light, haze, weave } from '../art.ts';
import { dark as nothing } from '../endings.ts';
import { aboard, person } from './people.ts';
import { BARN, BRASS, DRIFT, DUSK, ICE, IRON, MUD, NAVY, OUT, PAPER, PITCH, POOL, ROPE, SEA, SEAGREEN, SHELL, WEED, WHITEWASH, barnacles, decking, fog, glitter, harborSky, moonOn, mudflats, post, ripple, stranded, water, weed } from './town.ts';

export const dark = nothing;
const ABYSS = ['#010108', '#020310', '#04071a', '#070d26', '#0b1634', '#122446', '#1e3c5c', '#3c6c80'];
const bubbles = (l: Live, t: number, n: number, seed: number, a = 0.7): void => { for (let i = 0; i < n; i++) { const u = (t * (0.05 + chance(i, 1, seed) * 0.07) + chance(i, 2, seed)) % 1; const s = 0.5 + Math.round(chance(i, 3, seed) * 3) / 2; l.box(chance(i, 4, seed) * 320 + Math.sin(u * 20 + i) * 2, 136 - u * 140, s, s, '#bff4ea', a * Math.sin(u * Math.PI)).box(chance(i, 4, seed) * 320 + Math.sin(u * 20 + i) * 2, 136 - u * 140, 0.5, 0.5, '#ffffff', a * Math.sin(u * Math.PI)); } };
/** Light, coming down through a great deal of water. */
const shafts = (l: Live, t: number, n: number, a = 0.09, color = '#8ce0d8'): void => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * 340 + Math.sin(t * 0.2 + i * 2) * 9; const w = 5 + chance(i, 1, 3) * 12; l.beam(x, 0, x + w, 0, x + w * 2 - 34, 130, x - 52, 130, color, a * (0.5 + 0.5 * drift(t * 0.5, i))); } };
/** Water with nothing in it, from the light on top to where there isn't any. */
const under = (p: Paint, from: number, by: number): Paint => p.box(0, 0, 320, 136, SEA, (x, y) => weave(Math.max(0, from - (y / S / 136) * by + (haze(x / 90, y / 24, 6) - 0.5) * 1.6), x, y), { glows: true });
/** The underside of the top of it. */
const ceiling = (p: Paint, y: number): Paint => p.box(0, 0, 320, y + 6, ICE, (x, b) => { const v = b / S / (y + 6); return 6.6 - v * 4.4 + Math.sin(x / 9 + cloud(x / 15, b / 4, 3) * 11 + b * 0.5) * 1.3; }, { glows: true, holes: (x, b) => b / S > y - 2 + Math.sin(x / 11) * 1.4 + cloud(x / 8, 2, 7) * 6 || (b / S > y - 4 && ((x + b) & 1) === 0) });

// ---- The end of the pier, where the plug has gone ----

const HORIZON = 40;
const RAIL = 116;
const handrail = (p: Paint): void => {
  p.air('#c8d8e0', '#5c70ac');
  decking(p, 320, RAIL, DRIFT, { seed: 7, mid: 3.8, first: 4.6 });
  p.box(0, RAIL - 1, 320, 1.5, PITCH, 1);
  for (let x = 6; x < 320; x += 76) { post(p, x, 99, 6, 20, DRIFT, 4.2); p.box(x - 1, 98, 8, 2.5, DRIFT, 6, { ink: true }); }
  p.box(0, 104, 320, 3.5, DRIFT, (x, _, __, v) => 5.6 - v * 2.8 + (cloud(x / 30, 1, 5) - 0.5) * 2, { ink: true });
};
const ROCK = ['#04060f', '#090e1c', '#121a2c', '#1f2a3c', '#31404e', '#4c5f64', '#78897e', '#b8c2a4'];
/** How far out a place is: 1 along the horizon, and less all the way down to the middle. */
const out = (x: number, y: number): number => Math.hypot((x / S - 160) / 236, (y / S - 94) / 54) + (cloud(x / 15, y / 9, 31) - 0.5) * 0.05 + (cloud(x / 60, y / 26, 32) - 0.5) * 0.07;
const SHELVES = [1.3, 0.87, 0.69, 0.5];
/** The sea with this much gone out of it. What it leaves goes down in steps, and every step is longer. */
function basin(p: Paint, gone: number, light = true): void {
  harborSky(p, 320, HORIZON + 4, light ? { moon: [257, 18], seed: 29 } : { stars: 2, glow: -2.4, fog: -1.4, seed: 29 });
  if (light) moonOn(p, 257, 18, 10);
  if (!gone) return void water(p, 320, HORIZON, 122, { moon: 257, end: 230 });
  const level = SHELVES[gone] ?? 0;
  const day = light ? 1 : 0.35;
  p.box(0, HORIZON, 320, 82, ROCK, (x, y) => {
    const d = out(x, y);
    const k = d > SHELVES[1] ? 0 : d > SHELVES[2] ? 1 : d > SHELVES[3] ? 2 : 3;
    if (k === 3) return Math.max(0, (d - 0.3) * 5 * day);
    const f = (SHELVES[k] - d) / (Math.min(SHELVES[k], 1.02) - SHELVES[k + 1]);
    const lit = Math.exp(-(((x / S - 246) / 90) ** 2)) * 1.2 * day;
    // On top of a step it's flat and wet; down the front of it, it's layers.
    const top = f < 0.42;
    return (top ? 4.6 - k * 0.8 + lit + (cloud(x / 16, y / 2, 33) - 0.5) * 2.4 : f < 0.5 ? 5.8 - k * 0.8 + lit : 3.1 - k * 0.7 - (f - 0.5) * 2 + Math.sin(d * 190 + cloud(x / 30, y / 30, 36) * 5) * 0.55 + (cloud(x / 3, y / 16, 34) - 0.5) * 2.4) * (0.4 + 0.6 * day);
  }, { holes: (x, y) => out(x, y) < level });
  p.box(0, HORIZON, 320, 82, POOL, (x, y) => (4 + (cloud(x / 20, y / 1.4, 38) > 0.6 ? 1.8 : 0)) * (0.45 + 0.55 * day), { glows: true, holes: (x, y) => {
    const d = out(x, y); const k = d > SHELVES[1] ? 0 : d > SHELVES[2] ? 1 : d > SHELVES[3] ? 2 : 3;
    return k > 2 || d < level || (SHELVES[k] - d) / (Math.min(SHELVES[k], 1.02) - SHELVES[k + 1]) > 0.36 || haze(x / 40, y / 4, 37) < 0.56;
  } });
  // What's left, going round.
  if (gone < 4) p.box(0, HORIZON, 320, 82, SEA, (x, y) => {
    const d = out(x, y); const a = Math.atan2((y / S - 94) * 4.4, x / S - 160) / 6.2832;
    const arm = (((a * 2 + Math.log(d + 0.02) * (0.8 + gone * 0.5)) % 1) + 1) % 1;
    return d > level - 0.02 ? 7 : 2.4 + d * 3.4 - gone * 0.3 + (arm < 0.16 ? 1.8 : arm > 0.84 ? -1 : 0) + (cloud(x / 15, y / 1.8, 35) > 0.66 ? 1.4 : 0) + Math.exp(-(((x / S - 250) / 20) ** 2)) * 1.6;
  }, { glows: true, holes: (x, y) => out(x, y) >= level });
}
const HIDE = ['#02040a', '#060c16', '#0c1a24', '#142c32', '#1f4442', '#30604f', '#54866a', '#9cbc90'];
/** Where its eye is, and how much of everything that is. */
const [EX, EY, RX, RY] = [160, 82, 132, 30];
const scales = (x: number, y: number): number => { const r = Math.floor(y / 7); const f = (((x + (r & 1) * 8) % 16) + 16) % 16; const v = ((y % 7) + 7) % 7; const d = Math.hypot((f - 8) / 8, v / 7); return d > 0.92 ? -1.6 : d > 0.72 ? 0.9 : 0; };
function eye(p: Paint, open: number, look: readonly [number, number], slit: number): void {
  // Skin. It goes on past both sides of everything, and it was the floor.
  const skin = (x: number, y: number) => Math.hypot((x / S - EX) / 176, (y / S - EY) / 44);
  p.box(0, HORIZON + 2, 320, 80, HIDE, (x, y) => {
    const d = skin(x, y);
    const lid = Math.hypot((x / S - EX) / RX, (y / S - EY) / RY);
    return 5.4 - d * 4.4 + Math.sin(lid * 17) * 0.9 * Math.min(1, lid) + scales(x, y) * (0.5 + d * 0.5) + (cloud(x / 11, y / 5, 41) - 0.5) * 1.8 + (y / S < EY ? 0.7 : -0.7);
  }, { glows: true, holes: (x, y) => skin(x, y) > 0.97 + (cloud(x / 9, y / 5, 42) - 0.5) * 0.14 });
  const arch = (x: number) => Math.sqrt(Math.max(0, 1 - ((x / S - EX) / RX) ** 2)) ** 1.3;
  const top = (x: number) => EY + 3 - arch(x) * RY * open;
  const low = (x: number) => EY + 3 + arch(x) * RY * 0.86 * open;
  const within = (x: number, y: number, by = 0) => Math.abs(x / S - EX) < RX - 1 && y / S > top(x) - by && y / S < low(x) + by;
  // A wet edge, and then the thing itself.
  p.box(EX - RX, HORIZON, RX * 2, 80, STUFF.night, (_x, y) => (y / S < EY ? 0 : 2.4), { glows: true, holes: (x, y) => !within(x, y, 2) });
  if (open < 0.1) return;
  const [cx, cy] = [EX + look[0], EY + 2 + look[1]];
  const R = 33;
  const JELLY = ['#120c18', '#2c1c28', '#54403c', '#7c7058', '#a0a076', '#c0c892', '#dcE4b4', '#f8fbe0'];
  const FIRE = ['#1a0610', '#481410', '#8a3010', '#c85c14', '#f09020', '#ffc040', '#ffe880', '#fffbd8'];
  p.box(EX - RX, HORIZON, RX * 2, 80, JELLY, (x, y) => {
    const u = (x / S - EX) / RX;
    const vein = Math.abs(cloud(x / 15, y / 5, 43) - 0.5) < 0.018 + Math.abs(u) * 0.02;
    return 5.4 - Math.abs(u) * 3.4 - Math.max(0, 1 - (y / S - top(x)) / 7) * 3 + (vein ? -2 : 0);
  }, { glows: true, holes: (x, y) => !within(x, y) });
  p.box(cx - R, cy - R, R * 2, R * 2, FIRE, (x, y) => {
    const [u, v] = [(x / S - cx) / R, (y / S - cy) / R]; const r = Math.hypot(u, v); const a = Math.atan2(v, u);
    return 7.2 - r * 4.4 + Math.sin(a * 41 + cloud(a * 9 + 40, r * 4, 44) * 8) * 1.1 - (r > 0.9 ? 2.8 : 0) + (r < 0.42 ? 0.7 : 0) - Math.max(0, 1 - (y / S - top(x)) / 8) * 3;
  }, { glows: true, holes: (x, y) => !within(x, y) || Math.hypot(x / S - cx, y / S - cy) > R });
  p.box(cx - 14, cy - R, 28, R * 2, STUFF.night, 0, { glows: true, holes: (x, y) => { const v = (y / S - cy) / (R * 0.92); return !within(x, y) || Math.abs(v) > 1 || Math.abs(x / S - cx) > slit * (1 - v * v) ** 0.8; } });
  if (open > 0.5) {
    // The sky, in it. And, once it has found them, a pier, with somebody on the end.
    p.fill([cx - 20, cy - 14, cx - 12, cy - 19, cx - 8, cy - 17, cx - 9, cy - 8, cx - 17, cy - 5], ICE, (_, __, u, v) => 7.2 - v * 2.4 - u * 0.6, { glows: true, soft: true });
    if (open > 0.9) { p.line([cx - 18, cy - 8.5, cx - 9, cy - 10.5], STUFF.night, 0, 1, { glows: true }); for (const [a, b] of [[-15.6, -9.6], [-13.4, -10], [-11.4, -10.6]]) p.line([cx + a, cy + b - 2, cx + a, cy + b], STUFF.night, 0, 1, { glows: true }); }
    p.line([cx + 12, cy + 15, cx + 17, cy + 9, cx + 19, cy + 3], ICE, 5, 2, { glows: true, soft: true });
  }
}
const going = (p: Paint, state: number): void => {
  basin(p, Math.min(4, state), state < 4);
  if (state === 5) {
    // It doesn't look like anything yet. It's only that the dark has a shape.
    p.box(0, HORIZON + 14, 320, 66, HIDE, (x, y) => { const [u, v] = [(x / S - 160) / 150, (y / S - 104) / 36]; const d = Math.hypot(u, v); return 3 - d * 2.6 + Math.sin(v * 13 + u * u * 5) * 0.9 + scales(x, y) * 0.5 + (v < -0.5 ? 1 : 0); }, { glows: true, holes: (x, y) => Math.hypot((x / S - 160) / 150, (y / S - 104) / 36) > 0.95 + (cloud(x / 12, y / 6, 5) - 0.5) * 0.14 });
  }
  if (state === 6) eye(p, 0.02, [0, 0], 4);
  if (state === 7) eye(p, 0.3, [-22, 1], 6);
  if (state === 8) eye(p, 0.72, [-26, -1], 9);
  if (state === 9) eye(p, 1, [0, 5], 3);
  handrail(p);
};
/** Falls, over every edge there is, until there's nothing left to fall. */
function falls(l: Live, t: number, gone: number): void {
  for (let i = 0; i < 26; i++) {
    const a = 3.3 + (i / 26) * 2.8; const k = 1 + (i % Math.min(3, gone));
    const d = SHELVES[k] + 0.07; const [x, y] = [160 + Math.cos(a) * 236 * d, 94 + Math.sin(a) * 54 * d];
    if (x < 2 || x > 318 || y < HORIZON + 2) continue;
    for (let q = 0; q < 5; q++) { const u = (t * 1.3 + q * 0.2 + chance(i, q, 7)) % 1; l.box(x + chance(i, q, 8) * 7, y + u * u * 9, 0.5, 1 + u * 2, '#d8fff0', 0.8 * (1 - u * 0.6)); }
  }
}
export const brink: Art = {
  air: 'pier', light: OUT,
  layers: [{ depth: 1, paint: (p) => { basin(p, 0); handrail(p); } }],
  objects: { basin: going },
  live: (l, t, on) => {
    const s = on.basin ?? 0;
    if (s < 4) l.glow(257, 18, 40, '#a8d8c8', 0.3);
    if (!s) return glitter(l, t, 0, 320, HORIZON + 2, 98, 50, 257);
    if (s < 4) { falls(l, t, s); for (let i = 0; i < 70; i++) { const r = SHELVES[s] * (0.2 + chance(i, 1, 9) * 0.76); const a = chance(i, 2, 9) * 6.28 - t * (0.14 / r); const y = 94 + Math.sin(a) * 54 * r; if (y < 97) l.box(160 + Math.cos(a) * 236 * r, y, 2 + r * 4, 0.5, i % 3 ? '#68b8bc' : '#f0fff4', 0.7); } }
    if (s === 4 || s === 5) for (let i = 0; i < 30; i++) { const u = (t * 0.25 + chance(i, 1, 9)) % 1; l.box(160 + (chance(i, 2, 9) - 0.5) * 220, 60 + u * u * 38, 0.5, 1 + u, '#7cb0b4', 0.5 * (1 - u)); }
    if (s >= 7) {
      const o = [0.3, 0.72, 1][s - 7]; const x = [138, 134, 160][s - 7]; l.glow(x, 86, 60 + o * 50, '#ffa828', 0.1 + o * 0.16 + 0.05 * drift(t * 2, 3), 0.6);
      // Water, still running out of the corners of it.
      for (let i = 0; i < 16; i++) { const a = EX + (i % 2 ? 1 : -1) * (RX - 4 - chance(i, 1, 2) * 50); const u = (t * 0.4 + chance(i, 2, 2)) % 1; l.box(a, 90 + u * 10, 0.5, 2, '#c8f4e0', 0.7 * (1 - u)); }
      if (s === 9) l.glow(160, 112, 120, '#ffb040', 0.12, 0.25);
    }
  },
};

// ---- High tide, from underneath ----

const LIGHTS = [[[108, 26, 0.9], [164, 18, 1.9], [216, 30, 1.4]], [[100, 62, 0.5], [168, 54, 2.5], [224, 68, 1.2]], [[92, 104, -0.5], [164, 98, 0.1], [232, 106, 3.3]], [[92, 102, 0.1], [168, 98, -0.6], [228, 104, 3.9]]] as const;
const deepWater = (p: Paint): void => {
  under(p, 5.4, 8.6); ceiling(p, 5);
  p.box(0, 112, 320, 24, ABYSS, (x, y, _, v) => 3.4 - v * 3 + (cloud(x / 9, y / 3, 5) - 0.5) * 2, { holes: (x, y) => y / S < 118 - haze(x / 40, 1, 9) * 10 });
  for (const [x, n, h] of [[30, 8, 44], [74, 5, 26], [136, 6, 30], [204, 4, 22], [262, 8, 40], [304, 7, 56]]) weed(p, x, 130, n, h, x, -1, ['#02060e', '#040b14', '#07141c', '#0a1e24', '#0e2a2c', '#143a34', '#1e4c3c', '#2c6448']);
};
export const underneath: Art = {
  air: 'under', noShadows: true, light: OUT,
  layers: [{ depth: 1, paint: deepWater }],
  objects: { sinking: (p, state) => {
    deepWater(p);
    for (const [x, y, dir] of LIGHTS[state - 1]) {
      const cone = (a: number, b: number) => { const [u, v] = [a / S - x, b / S - y]; const long = u * Math.cos(dir) + v * Math.sin(dir); const wide = Math.abs(v * Math.cos(dir) - u * Math.sin(dir)); return long > 0 && long < 66 && wide < 2 + long * 0.3 ? 1 - long / 66 : 0; };
      // Near the bottom there's something for the light to fall on. It has scales.
      p.box(0, 0, 320, 136, state > 2 ? HIDE : SEA, (a, b) => weave(2.6 + cone(a, b) * 4.6 + (state > 2 ? scales(a, b) * 1.2 : 0), a, b), { glows: true, holes: (a, b) => { const c = cone(a, b); return c <= 0 || (c < 0.3 && ((a + b) & 1) === 0) || (c < 0.12 && (a & 1) === 0); } });
      p.line([x - Math.cos(dir) * 5, y - Math.sin(dir) * 5, x, y], STUFF.night, 2, 5).line([x - Math.cos(dir) * 5, y - Math.sin(dir) * 5, x, y], BARN, 5, 3).oval(x, y, 2, 2, STUFF.lamp, 7, { glows: true, ink: true });
    }
  } },
  live: (l, t, on) => {
    const s = on.sinking ?? 0;
    shafts(l, t, 5, s > 2 ? 0.04 : 0.1); bubbles(l, t, 22, 5);
    if (s) for (const [i, [x, y, dir]] of LIGHTS[s - 1].entries()) { l.glow(x, y, 12, '#fff0b0', 0.7); l.glow(x + Math.cos(dir) * 24, y + Math.sin(dir) * 24, 30, '#90e0c8', 0.14 + 0.08 * drift(t * 3, i)); for (let k = 0; k < 4; k++) { const u = (t * 0.5 + k / 4 + i * 0.3) % 1; l.box(x + Math.sin(u * 9 + k) * 2, y - 4 - u * 26, 1, 1, '#c8fff0', 0.7 * (1 - u)); } }
    // Something goes by, between here and the top.
    const e = (t + 6) % 16; if (e < 7) { const x = -90 + (e / 7) * 500; l.put('lt something', 0, 0, 120, 30, (p) => void p.fill([0, 14, 22, 5, 54, 1, 84, 6, 102, 13, 119, 4, 114, 15, 120, 27, 101, 17, 80, 23, 64, 23, 52, 30, 52, 23, 20, 20], SEA, (_, __, ___, v) => 1.6 - v * 1.4, { glows: true, soft: true }), { dx: x, dy: 34, a: 0.6 }); }
  },
};

// ---- The town sign, where it has always been ----

export const signBelow: Art = {
  air: 'under', light: { tint: '#b4e8e0', shade: '#3c74a0', rim: '#d8fff0', from: -1 },
  layers: [{ depth: 1, paint: (p) => {
    under(p, 7, 5); ceiling(p, 3);
    p.air('#b0e0dc', '#3c6c9c');
    for (const [x, y, s, c] of [[20, 92, 0.9, BARN], [300, 96, 0.8, NAVY]] as const) { stranded(p, x, y, s, c, x > 100 ? -1 : 1); p.box(x - 40, y - 40, 80, 60, SEA, 3.6, { glows: true, holes: (a, b) => (a + b) % 2 === 0 || y / 1 > 200 }); }
    p.box(0, 108, 320, 28, MUD, (x, y, _, v) => 4.4 - v * 2 + (cloud(x / 20, y / 3, 5) - 0.5) * 2.4 + Math.sin(y * 0.7 + cloud(x / 30, y / 6, 6) * 9) * 0.5);
    p.shadow(144, 114, 92, 5, 2); for (const x of [70, 206]) post(p, x, 82, 8, 33, DRIFT, 4.4);
    p.box(52, 14, 184, 72, WHITEWASH, (_, __, u, v) => 5.6 - u - v * 1.2, { ink: true, edge: 1.5 }).box(56, 18, 176, 64, NAVY, 3, { edge: -1 }).box(57.5, 19.5, 173, 61, PAPER, (_, __, u, v) => 5.8 - u * 0.7 - v * 0.9, { grain: (x, y) => (cloud(x / 40, y / 1.8, 4) > 0.68 ? -0.9 : cloud(x / 14, y / 16, 9) > 0.7 ? -0.9 : 0) });
    p.sign('slackBig', 93, 37, NAVY, 1.4, { dx: 2, dy: 2 }).sign('slackBig', 93, 37, NAVY, 2.8).sign('harborBig', 180, 37, NAVY, 1.4, { dx: 2, dy: 2 }).sign('harborBig', 180, 37, NAVY, 2.8);
    p.box(66, 56, 156, 0.5, SEAGREEN, 4).box(66, 58, 156, 0.5, SEAGREEN, 4).text('POP.', 102, 68, BARN, 2.8, { font: 'shriek' }).text('212', 158, 68, BARN, 2.8, { font: 'shriek' });
    barnacles(p, 54, 72, 40, 13, 16, 3); barnacles(p, 212, 16, 22, 20, 10, 8); weed(p, 62, 14, 7, 10, 4, 1); weed(p, 222, 85, 9, 16, 9, 1); weed(p, 110, 85, 6, 9, 12, 1); weed(p, 52, 15, 4, 15, 5, -1);
    for (const [x, n, h] of [[14, 10, 60], [44, 6, 30], [262, 9, 48], [304, 10, 72], [150, 5, 14]]) weed(p, x, 120, n, h, x, -1, x % 4 ? WEED : SEAGREEN);
    p.wash('#041428', (_, y) => 0.45 * Math.max(0, (y - 100) / 36));
  } }],
  objects: { newNumber: (p) => {
    p.air('#b0e0dc', '#3c6c9c'); p.box(136, 58.5, 48, 20, PAPER, 5.4, { grain: rough(0.8, 4) });
    p.text('215', 158.5, 68.5, STUFF.red, 2, { font: 'shriek' }).text('215', 158, 68, STUFF.red, 4.8, { font: 'shriek' });
    for (const [x, h] of [[146, 7], [150.5, 4], [159, 9], [167, 5], [171, 8]]) p.line([x, 75, x, 75 + h * 0.5], STUFF.red, 4.4, 2);
  } },
  live: (l, t, on) => {
    shafts(l, t, 6, 0.11); bubbles(l, t, 16, 8);
    // The paint doesn't run. It drifts.
    if (on.newNumber) for (let i = 0; i < 12; i++) { const u = (t * 0.1 + i / 12) % 1; l.glow(146 + (i % 5) * 6.4 + Math.sin(u * 6 + i) * (4 + u * 16), 76 - u * 46, 3 + u * 7, '#c02838', 0.5 * (1 - u)); }
    for (let i = 0; i < 7; i++) { const u = ((t * 0.03 + i * 0.14) % 1) * 360 - 20; const y = 94 + Math.sin(u * 0.05 + i) * 5 + i; l.box(u, y, 3, 1, '#a8e0d4').box(u - 1, y - 0.5, 1, 2, '#6cb0b4'); }
  },
};

// ---- In the snow globe, looking out ----

const snowy = (l: Live, t: number, seed: number, n: number, near: number): void => { for (let i = 0; i < n; i++) { const u = (t * (0.05 + chance(i, 1, seed) * 0.05) * near + chance(i, 2, seed)) % 1; l.box(chance(i, 3, seed) * 320 + Math.sin(t * 0.8 + i) * 5, u * 134, near > 1 ? 1.5 : 1, near > 1 ? 1 : 0.5 + (i % 2) / 2, '#ffffff', 0.9); } };
const SNOW = ['#2c3c68', '#48608c', '#6c88ac', '#94b0c4', '#bcd2d6', '#dcebe4', '#f4fbf2', '#ffffff'];
function winter(p: Paint): void {
  p.box(0, 96, 320, 40, SNOW, (x, y, _, v) => 5.8 - v * 1.6 + (haze(x / 50, y / 8, 4) - 0.5) * 2.6, { holes: (x, y) => y / S < 99 + Math.sin(x / 50) * 2 });
  for (const [x, w, h, wall] of [[24, 46, 36, BARN], [202, 38, 32, BRASS], [254, 46, 40, NAVY]] as const) {
    p.shadow(x + w / 2, 106, w * 0.6, 3, 1.4);
    p.box(x, 106 - h, w, h, wall, (_, __, u, v) => 5 - u * 1.8 - v * 0.8, { ink: true, edge: 1.3, grain: (_, b) => (b % 7 === 0 ? -1.2 : b % 7 === 1 ? 0.6 : 0) });
    p.box(x + w - 12, 82 - h * 0.6, 6, 16, STUFF.brick, 4, { ink: true }).fill([x + w - 13, 82 - h * 0.6, x + w - 9, 79 - h * 0.6, x + w - 5, 82 - h * 0.6], SNOW, 7, { ink: true });
    p.fill([x - 5, 107 - h, x + w / 2, 84 - h, x + w + 5, 107 - h, x + w + 3, 110 - h, x - 3, 110 - h], SNOW, (_, b, u, v) => 7.4 - u * 1.6 - (v > 0.8 ? 1.6 : 0) + Math.sin(b * 0.6) * 0.3, { ink: true, edge: 1, soft: true });
    p.box(x + w / 2 - 5, 88, 10, 18, PITCH, 4, { ink: true, edge: 1 }).oval(x + w / 2, 94, 2, 2, STUFF.lamp, 6, { glows: true });
    for (const a of [5, w - 14]) { p.box(x + a, 114 - h, 9, 9, STUFF.lamp, (_, __, ___, v) => 6.8 - v * 1.6, { ink: true, glows: true }).box(x + a + 4, 114 - h, 1, 9, PITCH, 2).box(x + a - 1, 122.5 - h, 11, 2, SNOW, 7, { ink: true }); p.lamp(x + a + 4, 108, 24, '#ffc060', 0.4, 0.4, 1); }
  }
  for (const [x, h] of [[88, 26], [182, 20], [310, 30], [8, 24]]) for (let k = 0; k < 4; k++) p.fill([x - h * 0.34 + k * h * 0.06, 106 - k * h * 0.22, x, 92 - k * h * 0.26 - h * 0.1, x + h * 0.34 - k * h * 0.06, 106 - k * h * 0.22], SEAGREEN, (_, __, u, v) => 4.6 - u * 2 + (v < 0.34 ? 2.4 : 0), { ink: true });
}
const SKIN = ['#3c1c2c', '#68303a', '#964c48', '#c0705a', '#dc9470', '#f0b88c', '#fcd8b0', '#fff0d8'];
/** Whoever picked it up. */
function giant(p: Paint): void {
  // A lamp-lit shop, a long way behind, out of focus.
  p.box(0, 0, 320, 110, STUFF.wood, (x, y, _, v) => weave(2.4 + (haze(x / 70, y / 50, 3) - 0.5) * 3 - v, x, y), { glows: true }); for (const [x, y, r] of [[22, 20, 15], [300, 30, 18], [286, 74, 9], [38, 64, 8]]) p.oval(x, y, r, r, STUFF.lamp, (a, b, u, v) => weave(6 - Math.hypot(u - 0.5, v - 0.5) * 6, a, b), { glows: true });
  const face = (x: number, y: number) => Math.hypot((x / S - 160) / 124, (y / S - 20) / 80);
  p.box(30, 0, 260, 102, SKIN, (x, y) => 6 - face(x, y) * 2.8 - Math.max(0, x / S - 190) / 42 + (cloud(x / 24, y / 15, 4) - 0.5) * 1.1 + (chance(x >> 1, y >> 1, 4) > 0.96 ? -0.9 : 0), { ink: true, holes: (x, y) => face(x, y) > 1 });
  for (const [d, k] of [[-54, 1], [54, -1]]) {
    const cx = 160 + d;
    p.tone([cx - 42, -6, cx + 42, -6, cx + 38, 50, cx, 60, cx - 38, 50], -0.9, { soft: true });
    p.oval(cx, 23, 35, 27, SHELL, (x, y, u, v) => 6.6 - Math.abs(u - 0.5) * 3 - Math.max(0, 0.3 - v) * 7 + (Math.abs(cloud(x / 11, y / 5, 7 + d) - 0.5) < 0.02 && Math.abs(u - 0.5) > 0.26 ? -1.4 : 0), { ink: true, glows: true });
    p.oval(cx + 2 * k, 28, 19, 19, POOL, (x, y) => { const [u, v] = [x / S - cx - 2 * k, y / S - 28]; const r = Math.hypot(u, v) / 19; return 6.2 - r * 3 + Math.sin(Math.atan2(v, u) * 31) * 0.9 - (r > 0.88 ? 2.4 : 0); }, { ink: true, glows: true }).oval(cx + 2 * k, 28, 8, 8, STUFF.night, 0, { glows: true });
    // All of Main Street, in the shine of it.
    p.fill([cx - 9, 13, cx + 1, 12, cx, 22, cx - 10, 23], ICE, 7, { glows: true }).box(cx - 8, 19, 2, 3, STUFF.night, 2, { glows: true }).box(cx - 5, 18, 2, 4, STUFF.night, 2, { glows: true });
    p.line([cx - 36, 19, cx - 26, 2, cx - 8, -5, cx + 10, -5, cx + 27, 2, cx + 36, 19], SKIN, 1, 5, { soft: true }).line([cx - 34, 33, cx - 18, 49, cx, 53, cx + 18, 49, cx + 34, 33], SKIN, 2, 2, { soft: true });
    p.line([cx - 34, 36, cx - 24, 52, cx - 8, 59, cx + 12, 58, cx + 28, 49], SKIN, 2.4, 1, { soft: true });
  }
  p.fill([148, 26, 172, 26, 184, 60, 178, 70, 142, 70, 136, 60], SKIN, (_, __, u, v) => 6.4 - Math.abs(u - 0.36) * 4 - (v > 0.84 ? 1.6 : 0), { soft: true }).oval(149, 66, 5, 3, SKIN, 0.4).oval(171, 66, 5, 3, SKIN, 0.4);
  p.fill([116, 78, 142, 75, 160, 77, 178, 75, 204, 78, 182, 86, 160, 88, 138, 86], BARN, (_, __, ___, v) => 5.6 - v * 2.6, { ink: true, soft: true }).line([116, 78, 160, 81, 204, 78], STUFF.night, 0, 2, { soft: true });
  // A collar, a tie, and what the tie costs.
  p.fill([96, 112, 112, 92, 146, 98, 160, 104, 174, 98, 206, 92, 220, 112], WHITEWASH, (_, __, u, v) => 6.6 - u * 1.4 - v, { ink: true, edge: 1.2 }).fill([150, 97, 170, 97, 168, 106, 174, 116, 146, 116, 152, 106], STUFF.teal, (x, y, u) => 5 - u * 2 + ((x + y) % 14 < 4 ? 1.6 : 0), { ink: true, edge: 1 });
  p.line([152, 100, 134, 93, 128, 88], ROPE, 1, 4).line([152, 100, 134, 93, 128, 88], ROPE, 6, 2).fill([106, 84, 124, 79, 130, 86, 131, 93, 111, 98], PAPER, (_, __, u, v) => 6.8 - u - v * 0.8, { ink: true, edge: 1.2 }).text('$4', 117.5, 88.5, BARN, 2, { font: 'big' }).oval(127.5, 88, 1, 1, STUFF.night, 0);
  // Fingers, all the way round the glass.
  for (const [x, d] of [[0, 1], [320, -1]]) for (let k = 0; k < 4; k++) p.fill([x - d * 4, 34 + k * 17, x + d * 22, 36 + k * 17, x + d * 29, 42 + k * 17, x + d * 22, 50 + k * 17, x - d * 4, 52 + k * 17], SKIN, (_, __, _u, v) => 5.6 - v * 2.6 - (d > 0 ? 0 : 0.6), { ink: true, soft: true }).fill([x + d * 20, 38.6 + k * 17, x + d * 27, 40 + k * 17, x + d * 27, 46 + k * 17, x + d * 20, 47 + k * 17], SHELL, 5.6, { ink: true });
}
/** The end of everything, going round. */
const glassy = (l: Live): void => void l.put('lt globe glass', 0, 0, 320, 136, (p) => {
  const edge = (y: number) => 30 * ((y / S - 58) / 78) ** 2;
  p.box(0, 0, 320, 136, ICE, (x, y) => { const d = Math.min(x / S, 320 - x / S) - edge(y); return d < -2 ? 2 - Math.min(2, -d / 5) + (((x + y) % 40) < 6 ? 2 : 0) : 6.6; }, { glows: true, holes: (x, y) => { const d = Math.min(x / S, 320 - x / S) - edge(y); return d > 0 || (d > -2 && ((x + y) & 1) === 0); } });
  p.fill([30, 20, 44, 6, 52, 6, 34, 26, 27, 50, 22, 50], ICE, 7, { glows: true, holes: (x, y) => ((x + y) & 1) === 0 }).line([284, 20, 294, 40, 297, 62], ICE, 6, 2, { glows: true, soft: true });
});
export const inGlobe: Art = {
  air: 'globe', light: { tint: '#e4ecf4', shade: '#7088c0', rim: '#ffffff', from: -1, ground: 0.8 },
  layers: [{ depth: 1, paint: (p) => { harborSky(p, 320, 104, { stars: 1.6, moon: [160, 24], fog: 0.4, seed: 71 }); moonOn(p, 160, 24, 9); p.air('#dce8f0', '#7c90c8'); winter(p); } }],
  objects: { lookingIn: (p) => { giant(p); p.air('#e8dcd0', '#8c80b0'); winter(p); } },
  live: (l, t, on) => {
    snowy(l, t, 3, 90, 1);
    if (on.lookingIn) { const u = (Math.sin(t * 1.1) + 1) / 2; l.glow(160, 104, 60, '#f4fcff', 0.5 * u, 0.3); }
  },
  over: (l, t) => { snowy(l, t, 7, 24, 1.8); glassy(l); },
};

// ---- Up ----

export const aloft: Art = {
  air: 'under', noShadows: true, light: { tint: '#c0dcec', shade: '#4c68ac', rim: '#e0fff8', from: -1 },
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 136, ABYSS, (x, y, _, v) => weave(2.4 + v * 4.6 + (haze(x / 90, y / 20, 3) - 0.5) * 2, x, y), { glows: true });
    for (let i = 0; i < 190; i++) { const [x, y] = [chance(i, 1, 5) * 320, 24 + chance(i, 2, 5) * 88]; p.dot(x, y, i % 4 ? '#a8d4dc' : '#fff4d0', i % 9 ? 3 : 6, true); if (i % 13 === 0) p.line([x - 1, y, x + 1, y], '#fff4d0', 4, 1, { glows: true }).line([x, y - 1, x, y + 1], '#fff4d0', 4, 1, { glows: true }); }
    // There's a top to it. There would have to be.
    p.box(0, 0, 320, 24, ICE, (x, y, _, v) => 5.4 - v * 2.6 + Math.sin(x / 10 + cloud(x / 18, y / 4, 3) * 11) * 1.4, { glows: true, holes: (x, y) => y / S > 19 + Math.sin(x / 22) * 1.6 + Math.sin(x / 9) * 0.8 || (y / S > 15 && ((x + y) & 1) === 0) });
    // Somebody, up past it, leaning over the side, with a light behind them.
    p.lamp(206, 4, 70, '#ffd890', 0.8, 0.5, 1); p.fill([182, 0, 184, 6, 192, 12, 206, 14, 220, 11, 227, 5, 228, 0], ABYSS, 1.4, { glows: true, soft: true }); for (const x of [198, 212]) p.oval(x, 7, 3, 2.2, BRASS, 7, { glows: true }).oval(x, 7.6, 1, 1.2, STUFF.night, 0, { glows: true });
    // The bottom of a very large rowboat.
    const hull = [64, 16, 76, 4, 104, -4, 146, -6, 184, -2, 196, 6, 206, 16, 196, 26, 180, 35, 146, 39, 106, 37, 78, 29];
    p.fill(hull, PITCH, (x, y, u, v) => { const d = Math.abs(v - 0.5) * 2; return 5.8 - u * 1.4 - d * 2 + (Math.abs(Math.sin((v - 0.5) * 17 + Math.cos((u - 0.5) * 3) * 0.8)) < 0.14 ? -2 : 0) + (cloud(x / 30, y / 2, 5) - 0.5) * 2; }, { ink: true, soft: true });
    p.fill([66, 15, 204, 14, 208, 17, 204, 20, 66, 19, 61, 17], PITCH, (_, __, u, v) => 7 - v * 3.4 - u, { ink: true }); barnacles(p, 84, 21, 92, 13, 34, 5); weed(p, 100, 35, 7, 15, 3); weed(p, 172, 33, 6, 20, 8); weed(p, 130, 38, 4, 8, 4);
    p.line([244, -2, 262, 30], PITCH, 1, 8).line([244, -2, 262, 30], ROPE, 4.6, 5).fill([258, 26, 267, 23, 285, 56, 281, 62, 274, 62], ROPE, (_, __, u, v) => 5.6 - u * 2 - v, { ink: true, edge: 1.2, soft: true });
    // The tops of clouds. Under those, three counties.
    for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) { const [x, y, q] = [i * 23 + chance(i, r, 6) * 14, 122 + r * 7 + chance(i, r, 7) * 5, 13 + chance(i, r, 8) * 9]; p.oval(x, y, q, q * 0.6, DUSK, (a, b, u, v) => 5.8 - v * 4.4 - u - r * 0.3 + (cloud(a / 8, b / 5, 9) - 0.5) * 2, { soft: true, glows: true }); }
  } }],
  live: (l, t) => {
    shafts(l, t, 5, 0.06); bubbles(l, t, 10, 4, 0.5);
    for (let y = 36; y < 74; y += 0.5) l.box(162 + Math.sin(y * 0.06 + t * 0.9) * (74 - y) * 0.04, y, 0.5, 0.5, (Math.floor(y * 2 + t * 8) % 9) < 2 ? '#ffffff' : '#a8ccd4');
    l.line(162, 74, 162, 78, '#e8f4f0', 1, 2).line(162, 78, 164.5, 80, '#e8f4f0', 1, 2).line(164.5, 80, 166, 77, '#e8f4f0', 1, 2);
    if (t % 6 < 0.2) l.box(194, 4.5, 8, 5, '#04071a').box(208, 4.5, 8, 5, '#04071a');
  },
};

// ---- The third shelf ----

const JARS = [64, 160, 256];
/** Her, going by behind them, to see that they're straight. */
const watching = (l: Live, x: number): void => void l.put('lt pantry eye', 0, 0, 120, 92, (p) => {
  const INK = ['#140828', '#26124a', '#3c1e62', '#582e80', '#7a489c', '#a06cb8', '#c89cd4', '#f4dcf0'];
  p.oval(60, 46, 59, 45, INK, (a, b, u, v) => 5 - Math.hypot(u - 0.35, v - 0.3) * 4 + (cloud(a / 12, b / 9, 3) - 0.5) * 1.6, { glows: true, ink: true });
  p.oval(60, 46, 42, 34, BRASS, (_, __, u, v) => 6.4 - (u + v) * 2, { ink: true, glows: true }).oval(60, 46, 38, 30, SHELL, (_, __, u, v) => 6.6 - Math.hypot(u - 0.5, v - 0.5) * 4, { ink: true, glows: true });
  p.fill([38, 42, 82, 42, 84, 46, 82, 50, 38, 50, 36, 46], STUFF.night, 0, { glows: true }).fill([20, 30, 40, 18, 62, 15, 84, 19, 99, 31, 98, 22, 80, 12, 60, 10, 38, 13, 22, 22], INK, 4, { glows: true, ink: true }).box(42, 30, 7, 5, SHELL, 7, { glows: true });
}, { dx: x, dy: 12 });
const jar = (l: Live, x: number): void => void l.put('lt pantry jar back', -38, 10, 76, 112, (p) => {
  p.box(-34, 28, 68, 90, STUFF.glass, (_a, _b, u) => 3.4 - Math.abs(u - 0.4) * 1.6 + Math.abs(u - 0.5) ** 4 * 30, { glows: true }).oval(0, 114, 30, 3.6, STUFF.glass, 4.4, { glows: true });
}, { dx: x, a: 0.4 });
const lid = (l: Live, x: number, i: number): void => void l.put(`lt pantry jar front ${i}`, -40, 8, 80, 114, (p) => {
  p.air('#e4dcec', '#7868ac');
  for (const d of [-1, 1]) p.line([d * 24, 26, d * 31, 30, d * 34, 37, d * 34, 113, d * 31, 117.5], ICE, 5, 3, { soft: true }); p.line([-31, 117.5, 31, 117.5], ICE, 5.6, 3);
  p.box(-30, 36, 3, 62, ICE, 7, { glows: true, holes: (_, y) => y > 172 && y < 180 }).box(-25, 38, 1, 40, ICE, 6, { glows: true }).box(28, 44, 1.5, 60, ICE, 4.4, { glows: true });
  p.box(-28, 13, 56, 14, STUFF.red, (a, _, u, v) => 5.8 - u * 2 - v * 1.6 + (a % 6 < 2 ? -0.9 : 0), { ink: true, edge: 1.5 }).oval(0, 13, 28, 3, STUFF.red, (_, __, u) => 6.4 - u * 1.6, { ink: true }); for (const a of [-14, -5, 5, 14]) p.oval(a, 13 + (Math.abs(a) < 9 ? 0.8 : -0.4), 1.6, 0.8, STUFF.night, 0);
  p.fill([-21, 100, 21, 99, 20.4, 115, -20.4, 115.6], PAPER, (_, __, u, v) => 6.2 - u - v, { ink: true, edge: 1.3, grain: rough(0.7, 5) }).box(-19, 101.5, 38, 0.5, BARN, 4).text(['KID', 'KID', 'KID'][i], 0.25, 108, NAVY, 1.4, { font: 'big' });
}, { dx: x });
export const pantry: Art = {
  air: 'shop', light: { tint: '#e8d8ec', shade: '#7864b0', rim: '#d0fff4', from: -1, ground: 0.5 },
  layers: [{ depth: 1, paint: (p) => {
    p.air('#dccce4', '#6c58a8'); p.box(0, 0, 320, 118, DUSK, (x, _, __, v) => 3.8 - v * 1.2 + (x % 28 === 0 ? -1.6 : x % 28 === 1 ? 0.8 : 0), { grain: (x, y) => (cloud(x / 2, y / 30, 4) - 0.5) * 1.3 }).wear(0, 0, 320, 118, -1, 30, 5, 0.45);
    // Behind the pickles.
    for (const [x, h, c] of [[10, 44, SEAGREEN], [104, 40, SEAGREEN], [118, 32, BARN], [204, 36, BRASS], [216, 46, SEAGREEN], [306, 40, NAVY]] as const) { p.box(x - 7, 117 - h, 14, h, c, (_, __, u, v) => 4.6 - Math.abs(u - 0.3) * 3 + v * 0.4, { ink: true, edge: 1, glows: c === BRASS }).box(x - 6, 112 - h, 12, 6, BRASS, (_, __, u) => 5 - u * 2, { ink: true }).box(x - 5, 120 - h, 1, h - 8, ICE, 6); if (c === SEAGREEN) for (let k = 0; k < 4; k++) p.oval(x - 3 + (k % 2) * 6, 114 - k * 6, 2.6, 5, WEED, 5, { ink: true }); p.box(x - 5, 100, 10, 7, PAPER, 5.4, { ink: true }); }
    p.box(0, 117, 320, 7, PITCH, (x, _, __, v) => 6.4 - v * 3 + (cloud(x / 40, v * 3, 4) - 0.5) * 2, { ink: true, edge: 1 }).box(0, 124, 320, 12, PITCH, 1.4).fall(0, 124, 320, 8, -1);
    for (let x = 0; x < 320; x += 10) p.fill([x, 120, x + 10, 120, x + 5, 127], SHELL, (_, __, ___, v) => 6.4 - v * 2, { ink: true }).oval(x + 5, 122.5, 0.8, 0.8, DUSK, 1);
    p.lamp(160, 10, 190, '#a8f0c8', 0.35, 0.8, 1.2).wash('#0c0420', (x, y) => 0.5 * Math.max(0, Math.hypot((x - 160) / 200, (y - 70) / 110) - 0.55));
  } }],
  live: (l, t) => { const u = ((t + 4) % 14) / 14; if (u < 0.7) watching(l, -130 + (u / 0.7) * 470 + Math.sin(u * 9) * 8); for (const x of JARS) { l.glow(x, 80, 44, '#a0f0e0', 0.1); jar(l, x); } },
  over: (l, t) => {
    for (const [i, x] of JARS.entries()) { lid(l, x, i); const b = (Math.sin(t * 1.3 + i * 2) + 1) / 2; l.glow(x + 4, 58, 13, '#e8fff8', 0.34 * b, 0.7); }
    const e = t % 14; for (const [i, x] of JARS.entries()) if (Math.abs(e - 5 - i) < 0.12) l.glow(x, 20, 20, '#ffffff', 0.5);
  },
};

// ---- In here ----

const spiral = (x: number, y: number): readonly [number, number, number] => { const [u, v] = [x / S - 160, (y / S - 58) * 1.25]; const r = Math.hypot(u, v); return [(((Math.log(r + 2) * 1.55 - Math.atan2(v, u) / 6.2832 + 9) % 1) + 1) % 1, r, Math.atan2(v, u)]; };
export const shellIn: Art = {
  air: 'shell', light: { tint: '#fce0d4', shade: '#a06888', rim: '#fff4e0', from: -1, ground: 0.4 },
  layers: [{ depth: 1, paint: (p) => {
    const PEARL = ['#1c0618', '#3c1028', '#6c2438', '#a04850', '#cc7c70', '#e8ac94', '#f8d8bc', '#fff6e4'];
    p.box(0, 0, 320, 136, PEARL, (x, y) => {
      const [f, r, a] = spiral(x, y);
      const rib = Math.sin(a * 26 + Math.log(r + 2) * 9) * 0.5;
      return Math.max(0, Math.min(1, (r - 5) / 46) * (7.4 - f * 5.4) + (f < 0.05 ? 1.2 : f > 0.94 ? -2.4 : 0) + rib * Math.min(1, r / 50) + (cloud(a * 12 + 40, r / 7, 4) - 0.5) * 0.9);
    }, { glows: true });
    p.box(0, 0, 320, 136, ICE, (x, y) => 5.4 + Math.sin(spiral(x, y)[1] * 0.3) * 1, { glows: true, holes: (x, y) => { const [f, r, a] = spiral(x, y); return r < 44 || f < 0.16 || f > 0.25 || cloud(a * 9 + 30, r / 6, 8) < 0.46; } });
    p.box(0, 117, 320, 19, SEA, (x, y, _, v) => 5.6 - v * 2.6 + Math.sin(y * 0.9 + cloud(x / 30, y / 4, 4) * 10) * 0.9, { glows: true }).box(0, 117, 320, 1, ICE, (x) => 5 + cloud(x / 10, 1, 3) * 3, { glows: true });
    p.oval(160, 132, 60, 6, SHELL, (_, __, u, v) => 6 - u * 1.4 - v * 1.6, { ink: true, soft: true });
    p.wash('#180414', (x, y) => 0.55 * Math.max(0, Math.hypot((x - 160) / 190, (y - 62) / 100) - 0.6));
  } }],
  live: (l, t) => {
    glitter(l, t, 0, 320, 119, 132, 20);
    // It keeps going round. And there, a long way in, whoever said the last one.
    const u = (t * 0.35) % 1; ripple(l, 160, 58, 8 + u * 90, '#ffe8d0', 0.22 * (1 - u), 0.8);
    const e = t % 9; if (e > 4 && e < 8.6) { const a = Math.min(1, (e - 4) * 2, (8.6 - e) * 3); const s = e > 6.5 ? 1 : 0; l.box(155.5 - s, 56.5, 2 + s, 1 + s / 2, '#fff8dc', a).box(162, 56.5, 2 + s, 1 + s / 2, '#fff8dc', a); l.glow(160, 57, 10, '#ffe0a0', 0.25 * a); }
  },
};

// ---- Main Street, the first one ----

function drowned(p: Paint, x: number, w: number, h: number, paint: Stuff, seed: number): void {
  const base = 108;
  p.box(x, base - h, w, h, paint, (_, __, u, v) => 4.4 - u * 1.4 - v * 0.6, { ink: true, edge: 1.2, grain: (a, b) => (b % 7 === 0 ? -1.3 : b % 7 === 1 ? 0.6 : 0) + (cloud(a / 9, b / 5, seed) > 0.66 ? -1 : 0) });
  p.fill([x - 4, base - h, x + w / 2, base - h - 20, x + w + 4, base - h], NAVY, (a, b, u) => 4.4 - u * 2 + (b % 5 === 0 ? -1.2 : 0) + ((a + (Math.floor(b / 5) & 1) * 4) % 8 === 0 ? -0.8 : 0), { ink: true, edge: 1.2 }).oval(x + w / 2, base - h - 7, 3.4, 3.4, STUFF.lamp, 5, { ink: true, glows: true }).box(x - 4, base - h, w + 8, 2, WHITEWASH, 4.6, { ink: true });
  for (const [i, [a, b]] of [[6, 9], [w - 17, 9], [6, 31], [w - 17, 31]].entries()) {
    if (b > h - 20) continue;
    p.box(x + a - 1, base - h + b - 1, 13, 15, WHITEWASH, 5, { ink: true }).box(x + a, base - h + b, 11, 13, STUFF.lamp, (_, __, u, v) => 6 - Math.hypot(u - 0.5, v - 0.3) * 3, { glows: true, ink: true });
    // They're all at home. They've all come to see.
    if ((i + seed) % 3 === 0) p.oval(x + a + 5.5, base - h + b + 6, 2.4, 3, STUFF.night, 0.6, { glows: true }).fill([x + a + 1.5, base - h + b + 13, x + a + 3, base - h + b + 9, x + a + 8, base - h + b + 9, x + a + 9.5, base - h + b + 13], STUFF.night, 0.6, { glows: true });
    p.box(x + a + 5, base - h + b, 0.5, 13, PITCH, 2).box(x + a, base - h + b + 6, 11, 0.5, PITCH, 2); p.lamp(x + a + 5, base - h + b + 8, 20, '#ffc868', 0.4, 1, 1);
  }
  p.box(x + w / 2 - 8, base - 24, 16, 24, PITCH, (_, __, u, v) => 4.4 - u * 1.4 - v, { ink: true, edge: 1.3 }).oval(x + w / 2, base - 17, 3.4, 3.4, STUFF.lamp, 6, { glows: true, ink: true }).ball(x + w / 2 + 5, base - 11, 0.9, 0.9, BRASS, {}, 6);
  barnacles(p, x + 1, base - 14, 10, 13, 6, seed); weed(p, x + w - 3, base - h + 2, 4, 14, seed, 1); weed(p, x + 2, base, 4, 14, seed + 4, -1);
}
export const oldStreet: Art = {
  air: 'under', light: { tint: '#b8ecdc', shade: '#3c6ca0', rim: '#fff0b8', from: -1, ground: 0.5 },
  lamps: [{ x: 152, y: 90, r: 70, color: '#ffe0a0', power: 0.5 }, { x: 264, y: 90, r: 70, color: '#ffe0a0', power: 0.5 }],
  layers: [{ depth: 1, paint: (p) => {
    under(p, 6, 5.4);
    // More of it, going on up the hill. Every window.
    for (let r = 0; r < 2; r++) for (let i = 0; i < 17; i++) { const [x, h] = [i * 20 - 6 + r * 9, 18 + chance(i, r, 4) * 16]; const y = 60 + r * 15; p.fill([x, y + 30, x, y - h * 0.5, x + 8, y - h * 0.5 - 8, x + 16, y - h * 0.5, x + 16, y + 30], SEA, 1.6 + (r ? -0.5 : 0.6), { glows: true }); for (const a of [3, 10]) if (chance(i, a, r) > 0.3) p.box(x + a, y - h * 0.5 + 4, 2, 3, STUFF.lamp, 4, { glows: true }); }
    p.air('#a8dcd4', '#34649c');
    for (const [i, [x, w, h, c]] of ([[-6, 50, 58, SEAGREEN], [50, 48, 66, DUSK], [104, 50, 56, NAVY], [160, 46, 68, SEAGREEN], [212, 50, 60, DUSK], [268, 54, 64, NAVY]] as const).entries()) drowned(p, x, w, h, c, i + 2);
    p.box(0, 107, 320, 29, MUD, (x, y, _, v) => 4.2 - v * 1.6 + (cloud(x / 18, y / 3, 5) - 0.5) * 2.2 + Math.sin(y * 0.8 + cloud(x / 30, y / 6, 7) * 9) * 0.5); p.fall(0, 107, 320, 4, -1.4);
    for (const x of [40, 152, 264]) { p.shadow(x, 112, 8, 2, 2).box(x - 1, 62, 2.5, 50, IRON, (_, __, u) => 6 - u * 3, { ink: true }).box(x - 3, 108, 6, 4, IRON, 5, { ink: true, edge: 1 }).ball(x, 57, 6, 6.5, STUFF.lamp, { glows: true, ink: true }, 6).box(x - 3, 62, 6, 2, IRON, 5, { ink: true }); p.lamp(x, 57, 60, '#ffe0a0', 0.8, 1, 1.4).lamp(x, 114, 52, '#ffd890', 0.7, 0.3, 1.4); }
    // The mailbox. It's quite full.
    p.shadow(20, 128, 9, 2, 2).box(13, 104, 14, 22, NAVY, (_, __, u, v) => 5.4 - u * 2 - v, { ink: true, edge: 1.3 }).oval(20, 104, 7, 4, NAVY, 5.6, { ink: true }).box(15, 107, 10, 2, STUFF.night, 0); for (const [x, y, d] of [[16, 104, -3], [21, 103, 2], [24, 105, 5]]) p.fill([x - 4, 108, x - 4 + d, y - 1, x + 4 + d, y - 2, x + 3, 108], PAPER, 6, { ink: true }); for (const [x, y] of [[36, 126], [8, 131], [44, 132]]) p.fill([x, y, x + 8, y - 1, x + 9, y + 3, x + 1, y + 4], PAPER, 5.4, { ink: true });
    for (const x of [88, 246, 308]) weed(p, x, 122, 6, 30, x, -1); p.wash('#041428', (_, y) => 0.4 * Math.max(0, (y - 108) / 30));
  } }],
  objects: { letSign: (p) => { p.air('#c8ecdc', '#4c78a8'); p.line([248, 87, 262, 82, 276, 87], ROPE, 5).box(246, 87, 32, 15, PAPER, (_, __, u, v) => 6.2 - u - v, { ink: true, edge: 1.3 }).text('LET', 262.25, 94.5, BARN, 3, { font: 'big' }); } },
  live: (l, t, on) => {
    shafts(l, t, 5, 0.07); bubbles(l, t, 18, 3); for (const x of [40, 152, 264]) l.glow(x, 57, 24, '#ffe0a0', 0.3 + 0.08 * drift(t * 2, x));
    for (let i = 0; i < 9; i++) { const u = ((t * (0.02 + (i % 3) * 0.008) + i * 0.13) % 1) * 380 - 30; const y = 30 + (i % 4) * 9 + Math.sin(u * 0.06 + i) * 4; l.box(u, y, 3, 1, '#9cd8cc').box(u - 1.5, y - 0.5, 1.5, 2, '#5ca0a8'); }
    if (!on.letSign) l.glow(262, 92, 20, '#ffe0a0', 0.2);
  },
};

// ---- On deck, in line ----

const DECKLIGHT: Light = { tint: '#c0e0d8', shade: '#486c9c', rim: '#d8fff0', from: 1 };
const LINE = aboard.map((who, i) => [who, 18 + i * 34, 118 + (i % 2)] as const);
export const queue: Art = {
  air: 'pier', light: { ...OUT, from: 1 },
  layers: [{ depth: 1, paint: (p) => {
    harborSky(p, 320, 74, { stars: 1, fog: 2.4, seed: 83, glow: 0.4 }); water(p, 320, 72, 108, { end: 124 });
    p.air('#c4dcd8', '#5870a8'); decking(p, 320, 106, PITCH, { seed: 9, mid: 4.2 });
    for (let x = 6; x < 290; x += 22) p.box(x, 86, 2.5, 21, WHITEWASH, (_, __, u) => 5.6 - u * 2.6, { ink: true }); for (const y of [86, 95]) p.box(0, y, 292, 2.5, WHITEWASH, (x, _, __, v) => 6.6 - v * 3 + (cloud(x / 12, 1, y) > 0.66 ? -2 : 0), { ink: true });
    p.oval(246, 96, 11, 11, STUFF.red, (_, __, u, v) => 5.6 - (u + v) * 1.4, { ink: true, edge: 1, holes: (x, y) => Math.hypot(x / S - 246, y / S - 96) < 5.6 }); for (const k of [0, 1, 2, 3]) p.oval(246 + Math.cos(k * 1.571 + 0.78) * 8.3, 96 + Math.sin(k * 1.571 + 0.78) * 8.3, 2.6, 2.6, WHITEWASH, 6);
    // The cabin, and its door, which is where the line begins.
    p.box(292, 20, 28, 92, WHITEWASH, (_, __, u, v) => 5.4 - u - v, { ink: true, edge: 1.3, grain: rough(0.7, 5) }).box(288, 16, 32, 5, WHITEWASH, 6.4, { ink: true, edge: 1 }).box(298, 44, 22, 66, PITCH, 3.4, { ink: true, edge: 1.3 }).oval(312, 62, 7, 7, BRASS, 5, { ink: true, edge: 1 }).oval(312, 62, 5, 5, STUFF.lamp, 6, { glows: true, ink: true }); p.fill([296, 28, 320, 28, 320, 40, 296, 40], NAVY, 3, { ink: true, edge: 1 }).text('HOPE', 309, 34, PAPER, 6, { font: 'say' }); p.lamp(312, 62, 60, '#ffd080', 0.6, 1, 1.4).lamp(306, 116, 54, '#ffc870', 0.5, 0.3, 1.2);
    weed(p, 292, 88, 5, 22, 7); weed(p, 140, 88, 4, 12, 4); weed(p, 60, 88, 5, 15, 2); barnacles(p, 293, 96, 7, 14, 7, 3);
    for (const [, x, y] of LINE) { p.shadow(x, y, 12, 2.4, 2.4); still(p, x + 2, y + 2); }
    // A suitcase, in flower.
    p.box(118, 104, 19, 15, BARN, (_, __, u, v) => 5 - u * 1.4 - v, { ink: true, edge: 1.3 }).box(118, 109, 19, 1, BRASS, 5).line([123, 104, 124, 100.5, 131, 100.5, 132, 104], PITCH, 5, 2); weed(p, 128, 101, 7, 9, 3, -1); for (const [x, y] of [[124, 94], [129, 91], [133, 95]]) p.oval(x, y, 1.6, 1.4, SHELL, 7, { ink: true }).dot(x, y, BRASS, 6);
  } }],
  live: (l, t) => {
    glitter(l, t, 0, 290, 74, 84, 20);
    // They've been facing the same way for a very long time. Mostly.
    const turn = Math.floor(t / 7); const who = Math.floor(chance(turn, 1, 4) * 5); const on = t % 7 > 4.6 && t % 7 < 6.4;
    for (const [i, [look, x, y]] of LINE.entries()) { const back = on && i === who; l.put(`lt aboard ${i} ${back ? 1 : 0}`, -24, -84, 48, 90, (p) => person(p, look, 0, 0, { yaw: back ? 0.1 : 1.35, light: DECKLIGHT, at: i * 9, mood: back ? { wide: 1, lookX: 0.4 } : {} }), { dx: x, dy: y }); if (back) for (const d of [-1.4, 1.4]) l.glow(x + d, y - 62, 2, '#d8fff0', 0.5); const u = (t * 0.7 + i * 0.37) % 1; l.box(x - 5 + i, y - 34 + u * u * 34, 0.5, 1.5, '#b8f0e4', 1 - u * 0.4); }
    fog(l, t, 320, 66, 22, 0.3, 'queue');
  },
  over: (l, t) => fog(l, t + 20, 320, 108, 28, 0.2, 'queue near'),
};
function still(p: Paint, x: number, y: number): void { p.oval(x, y, 11, 1.8, POOL, (_, __, ___, v) => 3 + v * 2, { glows: true }); }

// ---- The last ferry ----

const MOON = [56, 24] as const;
const flats = (p: Paint): void => { harborSky(p, 320, 68, { moon: MOON, seed: 47, stars: 1.2 }); moonOn(p, ...MOON, 11); mudflats(p, 320, 64, 120, { moon: MOON[0], seed: 23, wet: 1.3 }); };
/** Small, and going. There are three of them on the deck, however small it gets. */
function steaming(p: Paint, x: number, y: number, s: number): void {
  const q = (pts: number[]) => pts.map((v, i) => (i % 2 ? y + v * s : x + v * s)); const box = (a: number, b: number, w: number, h: number, c: Stuff, t: number, glows = false) => p.fill(q([a, b, a + w, b, a + w, b + h, a, b + h]), c, (_, __, u) => t - u * 1.4, { ink: s > 0.4, glows });
  p.air('#d8e0e0', '#6c80b8');
  p.tone(q([-40, 24, 40, 24, 30, 30, -32, 30]), -1.6); box(-5, -32, 12, 16, BARN, 5.6); box(-5, -27, 12, 4, WHITEWASH, 6.4); box(-26, -16, 50, 18, PAPER, 6); box(-29, -18, 56, 2.4, WHITEWASH, 6.6);
  for (let i = 0; i < 6; i++) box(-22 + i * 7.6, -12, 4, 6.4, STUFF.lamp, 7.6, true);
  p.fill(q([-42, 0, 42, 0, 34, 25, -30, 25]), NAVY, (_, __, u) => 4.6 - u * 1.6, { ink: true }).fill(q([-42, 0, 42, 0, 40, 9, -38.6, 9]), WHITEWASH, (_, __, u) => 6.4 - u * 1.2).fill(q([-38.6, 9, 40, 9, 39, 12, -37, 12]), BARN, 5);
  for (const a of [-38, -34.6, -31]) p.box(x + a * s, y - 8 * s, Math.max(0.5, 2 * s), 8 * s, STUFF.night, 2);
  p.lamp(x, y + 28 * s, 60 * s + 10, '#ffc060', 0.6, 0.25, 1.2);
}
function alongside(p: Paint): void {
  p.air('#d8e0e0', '#6c80b8');
  // Cabin, funnel, and every light on.
  p.box(238, -4, 40, 18, BARN, (_, __, u) => 5.6 - u * 2.4, { ink: true }).box(238, 4, 40, 5, WHITEWASH, (_, __, u) => 6.4 - u * 2);
  p.box(216, 12, 104, 62, PAPER, (_, __, u, v) => 6 - u * 0.8 - v * 0.8, { ink: true, edge: 1.3, grain: (x, y) => (x % 26 === 0 ? -1 : 0) + (cloud(x / 5, y / 20, 4) > 0.7 ? -0.7 : 0) }).box(210, 9, 110, 4.5, WHITEWASH, (_, __, ___, v) => 6.8 - v * 2.6, { ink: true });
  for (const x of [226, 256, 286]) { p.box(x, 22, 20, 28, BRASS, 4.6, { ink: true, edge: 1.2 }).box(x + 2, 24, 16, 24, STUFF.lamp, (_, __, u, v) => 6.8 - Math.hypot(u - 0.5, v - 0.3) * 2.4, { glows: true, ink: true }).box(x + 9.5, 24, 1, 24, BRASS, 3); p.lamp(x + 10, 36, 40, '#ffc868', 0.5, 1, 1.2); }
  // Her deck, and her side, in far better paint than anybody has seen on her.
  p.fill([14, 72, 320, 72, 320, 78, 17, 78], STUFF.wood, 5.4, { ink: true });
  p.fill([10, 74, 320, 74, 320, 114, 40, 114, 22, 96], NAVY, (_x, y, u, v) => 4.4 - u * 0.8 - v * 1.4 + (y % 15 === 0 ? -1 : y % 15 === 1 ? 0.6 : 0), { ink: true }).fill([10, 74, 320, 74, 320, 90, 18, 90], WHITEWASH, (_, __, u, v) => 6.6 - u * 0.6 - v, { edge: 1 }).fill([18, 90, 320, 90, 320, 94, 20.6, 94], BARN, (_, __, ___, v) => 5.8 - v * 2);
  p.sign('perseverance', 122, 82.5, NAVY, 1.8); for (const x of [44, 210, 250, 290]) p.oval(x, 101, 4, 4, BRASS, 5, { ink: true, edge: 1 }).oval(x, 101, 2.6, 2.6, STUFF.lamp, 7, { glows: true });
  p.tone([30, 112, 320, 112, 320, 120, 44, 120], -1.8);
}
export const leaving: Art = {
  air: 'pier', light: OUT,
  lamps: [{ x: 230, y: 40, r: 150, color: '#ffc868', power: 0.6 }],
  layers: [{ depth: 1, paint: (p) => { flats(p); handrail(p); } }],
  objects: { departing: (p, state) => { flats(p); if (state === 1) alongside(p); else steaming(p, state === 2 ? 208 : 248, state === 2 ? 74 : 67, state === 2 ? 0.66 : 0.28); handrail(p); } },
  live: (l, t, on) => {
    const s = on.departing ?? 0;
    l.glow(...MOON, 44, '#a8d8c8', 0.3); glitter(l, t, 0, 320, 68, 98, 22, MOON[0]);
    if (s > 1) { const [x, y, k] = s === 2 ? [208, 74, 0.66] : [248, 67, 0.28]; l.glow(x, y - 4 * k, 50 * k + 8, '#ffb848', 0.16 + 0.05 * drift(t * 3, 2)); for (let i = 0; i < 9; i++) { const u = (t * 0.1 + i / 9) % 1; l.glow(x + 1 * k + u * 44 * k, y - 34 * k - u * 26, (3 + u * 13) * k + 1, '#a8b4c0', 0.3 * (1 - u)); } for (const [i, a] of [-37, -33.6, -30].entries()) l.line(x + a * k, y - 7 * k, x + (a + Math.sin(t * 5 + i * 2) * 3) * k, y - 13 * k, '#fff4d8', 1, 1); }
    fog(l, t, 320, 60, 16, 0.22, 'leaving');
  },
  over: (l, t, on) => {
    if (on.departing === 1) l.put('lt ferry rail', 0, 46, 222, 32, (p) => { p.air('#d8e0e0', '#6c80b8'); for (let x = 18; x < 216; x += 22) p.box(x, 50, 2, 25, WHITEWASH, (_, __, u) => 6.4 - u * 3, { ink: true }); for (const y of [48.5, 58, 67]) p.box(14, y, 203, y < 50 ? 3 : 1.5, y < 50 ? BRASS : WHITEWASH, (_, __, ___, v) => 6.8 - v * 3, { ink: true }); });
    fog(l, t + 30, 320, 110, 24, 0.14, 'leaving near');
  },
};
