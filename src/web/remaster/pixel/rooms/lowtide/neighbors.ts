/** Who isn't a person in Slack Harbor, or is, but comes with furniture. */
import { type Live, drift } from '../../live.ts';
import { S, STUFF, chance, cloud, rough } from '../../paint.ts';
import type { Creature } from '../../creatures.ts';
import type { Look } from '../../../roto/figure.ts';
import type { Light } from '../../../roto/figure.ts';
import { LOOKS, person } from './people.ts';
import { BARN, BRASS, ICE, IRON, MUD, NAVY, PAPER, PITCH, POOL, ROPE, SEA, SEAGREEN, SHELL, WEED, WHITEWASH, barnacles, weed } from './town.ts';

const blinks = (t: number, seed: number): boolean => Math.sin(t * 0.9 + seed) > 0.985 || Math.sin(t * 0.37 + seed * 3) > 0.995;
const DESK: Light = { tint: '#f4f0dc', shade: '#6c80b0', rim: '#c8fff0', from: -1 };
/** Somebody cut off by what they're behind. Each of their faces is painted once. */
function sitter(l: Live, name: string, x: number, y: number, look: Look, box: readonly [number, number, number, number], t: number, open: number | null, to: number, { dy = 0, yaw = 0.15, light = DESK } = {}): void {
  const n = open === null ? 0 : Math.round(Math.min(1, open) * 3);
  const shut = blinks(t, name.length * 3) ? 1 : 0;
  const side = Math.round(to);
  l.put(`lt ${name} ${n} ${shut} ${side}`, box[0], box[1], box[2], box[3], (p) => person(p, look, 0, dy, { yaw: yaw + side * 0.28, mood: { open: n / 3, blink: shut, lookX: side }, light, within: box }), { dx: x, dy: y });
}

// ---- Gerald ----

const FEATHER = ['#4c5478', '#7c86a4', '#a8b2c4', '#ccd4da', '#e6eae6', '#f6f8ee', '#ffffff', '#ffffff'];
const WING = ['#1c2238', '#303a54', '#4a566e', '#6a7888', '#8e9aa4', '#b0bac0', '#d2dada', '#f2f8f4'];
const BEAK = ['#5c2414', '#94401c', '#cc6420', '#f08c2c', '#fcb444', '#ffd878', '#fff2c0', '#ffffff'];
const gull: Creature = (l, x, y, { t, open, to }) => {
  const bob = open === null ? Math.round(Math.max(0, Math.sin(t * 1.3)) * 1.4) / 2 : Math.round(open * 2) / 2;
  const ruffle = t % 9 < 0.6 ? Math.round(Math.sin(t * 40)) / 2 : 0;
  l.put('lt gull body', -16, -26, 34, 28, (p) => {
    for (const [a, d] of [[-2, -1], [4, 1]]) p.line([a, -8, a + d * 0.4, -1], BEAK, 0, 4).line([a, -8, a + d * 0.4, -1], BEAK, 4, 2).line([a - 3, -0.4, a + 3, -0.4], BEAK, 0, 4).line([a - 3, -0.6, a + 2.6, -0.6], BEAK, 4.6, 2);
    p.fill([-6, -24, -9, -18, -9, -11, -4, -6.4, 4, -5.8, 10, -8.6, 15, -12, 8, -17, 2, -22], FEATHER, (a, b, u, v) => 6 - u * 1.4 - v * 2.4 + (cloud(a / 3, b / 3, 4) - 0.5), { ink: true, soft: true });
  }, { dx: x, dy: y });
  l.put('lt gull wing', -8, -21, 28, 18, (p) => void p.fill([-5, -17, 1, -19, 8, -16, 13, -11.6, 17.4, -9.4, 11, -7.4, 4, -7.6, -2, -10.6], WING, (a, b, u, v) => 5.6 - v * 2 - u * 0.8 + (((a + b * 2) % 9) < 1 ? -1.3 : 0), { ink: true, soft: true }).fill([10, -11, 19, -9.4, 18, -7, 9, -7.6], STUFF.night, 2.6, { ink: true }).dot(16, -8.4, FEATHER, 6).dot(13, -9, FEATHER, 6), { dx: x + ruffle, dy: y });
  const [hx, hy] = [x - 5 + to * 1, y - 26 + bob];
  l.put(`lt gull head ${to > 0.4 ? 1 : 0}`, -9, -9, 18, 20, (p) => void p.fill([-5, -3, -2.6, -6.6, 2, -7, 5.4, -4, 5.8, 1, 5, 9, -3.4, 9, -4.6, 3], FEATHER, (_, __, u, v) => 6.6 - u * 2 - v * 1, { ink: true, soft: true }), { dx: hx, dy: hy });
  // He disapproves from underneath a brow.
  for (const [d, w] of [[-2.6, 2.5], [1.6, 3]]) { l.box(hx + d - w / 2, hy - 3, w, 2.5, '#f4c83c').box(hx + d - 0.5 + Math.round(to) / 2, hy - 2.5, 1, 1.5, '#100c1c').box(hx + d - w / 2, hy - 3.5, w, 1, '#1c2238'); if (blinks(t, 3)) l.box(hx + d - w / 2, hy - 3, w, 2.5, '#a8b2c4'); }
  const g = open === null ? 0 : Math.round(Math.min(1, open) * 4) / 2;
  l.put('lt gull bill', -12, -3, 14, 7, (p) => void p.fill([0, -1.6, -5, -1.4, -9, 0, -10, 2, -8, 2, -5, 1, 0, 1.4], BEAK, (_, __, ___, v) => 5.6 - v * 2, { ink: true, edge: 1 }), { dx: hx - 2.4, dy: hy + 1 - g * 0.3 });
  l.put('lt gull jaw', -10, 0, 12, 5, (p) => void p.fill([0, 1, -4, 1.2, -7, 2, -4, 3, 0, 3], BEAK, 3.6, { ink: true }).dot(-5.5, 2, STUFF.red, 4), { dx: hx - 2.4, dy: hy + 1 + g * 1.4 });
  if (g) l.box(hx - 7.4, hy + 2.5, 5, g * 1.3, '#7c1c28');
  return { mouth: [hx - 6, hy + 2], top: y - 34 };
};

// ---- The diver ----

const CANVAS = ['#241c28', '#40322e', '#64503e', '#8a7050', '#ac9064', '#ccb27e', '#e8d4a2', '#fff6d0'];
const diver: Creature = (l, x, y, { t, open, to }) => {
  const sway = Math.round(Math.sin(t * 0.8) * 1.2) / 2;
  // The hose goes up as far as anybody can see, which isn't far.
  for (let k = 0; k < 24; k++) { const a = x + 12 + Math.sin(k * 0.3 + t * 0.7) * k * 0.12; l.box(a, y - 52 - k * 4, 2, 4.5, k % 2 ? '#3c2c34' : '#54424a').box(a, y - 52 - k * 4, 0.5, 4.5, '#8a7468'); }
  l.put('lt diver', -19, -44, 38, 46, (p) => {
    for (const d of [-1, 1]) {
      p.fill([d * 1, -22, d * 9, -22, d * 9.6, -8, d * 8.6, -5, d * 2, -5], CANVAS, (_a, b, u) => (d < 0 ? 5 : 4) - u * 1.6 + Math.sin(b * 0.7) * 0.7, { ink: true, edge: 1 });
      p.fill([d * 0.6, -6, d * 10, -6, d * 12.4, -2, d * 12, 0.6, d * 0.6, 0.6], IRON, (_, __, u, v) => 5 - u * 1.4 - v * 1.4, { ink: true, edge: 1.2 }).box(d > 0 ? 1.4 : -10.4, -5, 9, 1, STUFF.wood, 4);
      p.fill([d * 8, -38, d * 14.6, -35, d * 16.4, -24, d * 15.4, -17, d * 11, -17, d * 9.6, -26], CANVAS, (_a, b, u) => (d < 0 ? 5 : 4) - u * 1.4 + Math.sin(b * 0.8 + 1) * 0.7, { ink: true, edge: 1 }).oval(d * 13.2, -14.6, 3.4, 3.6, BARN, (_, __, u, v) => 5.4 - u * 1.6 - v, { ink: true });
    }
    p.fill([-9.6, -40, 9.6, -40, 12, -34, 11, -20, -11, -20, -12, -34], CANVAS, (a, b, u, v) => 5.6 - u * 2 - v * 0.8 + (cloud(a / 5, b / 4, 5) - 0.5) * 1.8, { ink: true, edge: 1 }).box(-11, -22.4, 22, 3, PITCH, 4, { ink: true, edge: 1 }).box(-2, -22.6, 4, 3.4, BRASS, 5.4, { ink: true, edge: 1 });
    // Lead, over the heart.
    for (const d of [-5, 5]) p.fill([d - 3.4, -33, d + 3.4, -33, d + 2.6, -27, d, -25.6, d - 2.6, -27], IRON, (_, __, u, v) => 5.6 - u * 2 - v, { ink: true, edge: 1 }); p.line([-5, -33, -3, -38], ROPE, 4, 2).line([5, -33, 3, -38], ROPE, 4, 2);
    p.fill([-11, -43, 11, -43, 12.6, -38, 8, -36.4, -8, -36.4, -12.6, -38], BRASS, (_, __, u, v) => 5.6 - Math.abs(u - 0.3) * 2.8 - v, { ink: true, edge: 1 }); for (const a of [-9, -4, 0.5, 5, 9]) p.oval(a, -39.6, 1, 1, BRASS, 7, { ink: true });
  }, { dx: x, dy: y });
  const n = open === null ? 0 : 1 + Math.round(Math.min(1, open) * 2);
  const [hx, hy] = [x + sway, y - 51];
  l.put('lt diver helmet', -15, -13, 30, 24, (p) => {
    for (const d of [-1, 1]) p.oval(d * 11.2, 0, 3, 4, BRASS, d < 0 ? 5 : 3, { ink: true, edge: 1 }).oval(d * 11.6, 0, 1.6, 2.4, STUFF.night, 2);
    p.oval(0, 0, 11, 11, BRASS, (a, b, u, v) => 6.6 - Math.hypot(u - 0.3, v - 0.25) * 5.4 + (cloud(a / 3, b / 3, 4) - 0.5) * 1, { ink: true }).oval(0, -10.4, 2.2, 1.4, BRASS, 5, { ink: true, edge: 1 });
    p.oval(0, 0.6, 8, 8, BRASS, (_, __, u, v) => 6.8 - (u + v) * 2, { ink: true }); for (let k = 0; k < 8; k++) p.dot(Math.cos(k * 0.785) * 7.2 - 0.25, 0.4 + Math.sin(k * 0.785) * 7.2, BRASS, 1);
    p.oval(0, 0.6, 6.2, 6.2, SEA, (_, __, _u, v) => 1 + v * 2, { ink: true, glows: true });
  }, { dx: hx, dy: hy });
  // A face, a long way in. It's a nice face.
  l.glow(hx, hy + 1, 5, '#58b8b8', 0.25 + n * 0.1); const e = Math.round(to) / 2;
  if (!blinks(t, 8)) for (const d of [-2, 2]) l.box(hx + d - 0.5 + e, hy - 1, 1, 1.5, '#d8fff0');
  if (n) l.box(hx - 1.5 + e, hy + 2.5, 3, n * 0.5, '#d8fff0'); else l.box(hx - 1.5 + e, hy + 3, 3, 0.5, '#7cc8c0');
  l.line(hx - 4.5, hy + 0.5, hx - 1, hy - 4, '#e8fff8', 0.7);
  for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; l.box(hx + 12 + Math.sin(u * 9 + i) * 1.4, hy - 4 - u * 26, 1 + u, 1 + u, '#c8f8ec', 0.6 * (1 - u)); }
  return { mouth: [hx, hy + 3], top: y - 64 };
};

// ---- Whoever has the sea ----

/** The Water Department: one desk, one lamp, and the sea in the cooler. */
const clerk: Creature = (l, x, y, { t, open, to }) => {
  sitter(l, 'clerk', x + 2, y, LOOKS.clerk, [-20, -72, 42, 46], t, open, to, { dy: -11 });
  l.put('lt clerk desk', -24, -66, 50, 68, (p) => {
    p.shadow(1, 0, 24, 2.6, 2.4);
    p.box(-20, -25, 41, 25, IRON, (_, __, u, v) => 5.4 - u * 1.8 - v * 1.3, { ink: true, edge: 1.5, grain: rough(0.5, 3) }).box(-21.5, -28, 44, 4, IRON, (_, __, u, v) => 6.8 - v * 2 - u, { ink: true, edge: 1 });
    p.box(-13, -20, 27, 13, PAPER, (_, __, u, v) => 6 - u - v, { ink: true, edge: 1.2 }).text('H2O', 0.75, -13.25, NAVY, 2, { font: 'big' });
    // Everything you owe, in two piles.
    for (let k = 0; k < 6; k++) p.box(12 + (k % 2) * 0.8, -29.4 - k * 1.2, 8, 1.2, PAPER, 6.4 - (k % 2), { ink: true }); p.box(3, -29, 7, 1, PAPER, 6.6, { ink: true }).line([6, -29.4, 10, -33], BRASS, 5, 1);
    // The cooler.
    p.box(-22, -32, 13, 4, IRON, 4.6, { ink: true, edge: 1 }).fill([-21, -32, -22, -36, -22, -56, -19, -59.6, -12, -59.6, -9, -56, -9, -36, -10, -32], STUFF.glass, (_, __, u) => 5.6 - Math.abs(u - 0.2) * 3.4, { ink: true, glows: true }).box(-21, -54, 11, 21, SEA, (a, b, u, v) => 5.4 - v * 3 - u * 0.6 + Math.sin(b * 0.8 + cloud(a / 6, b / 3, 2) * 7) * 0.7, { glows: true }).box(-19, -62.4, 7, 3, NAVY, 4.4, { ink: true, edge: 1 }).box(-20.6, -55, 0.5, 20, ICE, 7, { glows: true });
  }, { dx: x, dy: y });
  for (let a = 0; a < 11; a++) l.box(x - 21 + a, y - 54 - Math.sin(t * 2.4 + a * 0.9) * 0.9, 1, 1, '#f0fff4');
  // One very small gull. And at the glass, sometimes, one very small ship.
  const g = x - 16 + Math.sin(t * 0.7) * 3; const f = Math.sin(t * 7) * 0.8; l.line(g - 1.5, y - 57 - f, g, y - 56.6, '#ffffff').line(g, y - 56.6, g + 1.5, y - 57 - f, '#ffffff');
  const s = (t % 15) - 2; if (s > 0 && s < 9) l.box(x - 20 + s, y - 55.6, 2, 1, '#9c4038').box(x - 19.5 + s, y - 57, 0.5, 1.5, '#f0e2c0');
  l.glow(x - 15, y - 44, 12, '#50b8c8', 0.2);
  return { mouth: [x + 2, y - 46], top: y - 64 };
};

const INKWELL = ['#1a0c38', '#2e1656', '#482474', '#683a94', '#8c58b0', '#b07ec8', '#d4ace0', '#f8e4f4'];
/** Miss Inkwell. She only came to tidy. */
const octopus: Creature = (l, x, y, { t, open, to }) => {
  const arm = (i: number, pts: number[], wide: number) => {
    const n = pts.length / 2;
    const all = (n - 1) * 8;
    // The outline goes down first, all along, so an arm is one thing and not a string of beads.
    for (const ink of [true, false]) for (let k = 0; k < all; k++) {
      const [q, f] = [Math.floor(k / 8), (k % 8) / 8];
      const s = Math.max(1, Math.round(wide * (1 - (k / all) * 0.72) * 2) / 2);
      const [a, b] = [pts[q * 2] + (pts[q * 2 + 2] - pts[q * 2]) * f, pts[q * 2 + 1] + (pts[q * 2 + 3] - pts[q * 2 + 1]) * f];
      if (ink) l.put(`lt ink edge ${s}`, -5, -5, 10, 10, (p) => void p.oval(0, 0, s + 0.5, s + 0.5, INKWELL, 0), { dx: a, dy: b });
      else l.put(`lt ink arm ${s}`, -5, -5, 10, 10, (p) => void p.oval(0, 0, s, s, INKWELL, (_, __, u, v) => 5.6 - u * 2 - v * 2), { dx: a, dy: b });
      if (!ink && k % 4 === i % 4 && s > 1) l.dot(a + (i % 2 ? -s * 0.6 : s * 0.4), b + s * 0.3, '#f4b8c0', 1, 2);
    }
  };
  const w = (i: number, v = 1) => Math.sin(t * (1.1 + i * 0.13) + i * 2) * v;
  // One folding, one stacking, one pointing, and five in reserve.
  arm(0, [x - 8, y - 26, x - 17 + w(0), y - 22, x - 21 + w(1, 1.6), y - 11, x - 17 + w(2, 2), y - 2], 4); arm(1, [x + 9, y - 26, x + 18 + w(3), y - 23, x + 22 + w(4, 1.6), y - 12, x + 18 + w(5, 2), y - 2], 4);
  l.put('lt inkwell', -19, -66, 38, 48, (p) => {
    p.fill([-14, -20, -14.6, -36, -15.6, -48, -12, -58, -4, -63.4, 5, -63.4, 12.6, -58, 16, -48, 14.8, -36, 14, -20, 0, -18], INKWELL, (a, b, u, v) => 6 - Math.hypot(u - 0.3, v - 0.2) * 4.2 + (cloud(a / 5, b / 5, 4) - 0.5) * 1.2, { ink: true, soft: true });
    for (const [a, b, r] of [[7, -54, 3], [12, -46, 2], [-9, -55, 2], [0, -58, 1.6], [9, -60, 1.3], [-12, -47, 1.4]]) p.oval(a, b, r, r * 0.9, INKWELL, 2, {}).oval(a + 0.4, b + 0.4, r * 0.6, r * 0.5, INKWELL, 3);
    for (const d of [-1, 1]) p.oval(d * 6.4, -38, 5.4, 5.6, BRASS, 5.4, { ink: true }).oval(d * 6.4, -38, 4.6, 4.8, SHELL, 6.4); p.box(-1.4, -39, 2.8, 1, BRASS, 6, { ink: true });
    for (const d of [-1, 1]) p.line([d * 11.8, -38, d * 14.6, -36, d * 15, -29, d * 11, -23], BRASS, 6, 1, { soft: true });
  }, { dx: x, dy: y });
  const shut = blinks(t, 21); for (const d of [-1, 1]) { const [a, b] = [x + d * 6.4, y - 38]; if (shut) l.box(a - 4, b - 4, 8, 6, '#8c58b0').box(a - 4, b + 2, 8, 0.5, '#2e1656'); else l.box(a - 2 + to * 1.4, b - 0.5, 4, 1.5, '#12081e').box(a - 1 + to * 1.4, b - 1.5, 2, 3.5, '#12081e').box(a - 1 + to * 1.4, b - 1.5, 0.5, 0.5, '#ffffff').box(a - 4, b - 4.5, 8, 1.5, '#8c58b0'); }
  const n = open === null ? 0 : Math.round(Math.min(1, open) * 6) / 2; l.box(x - 2.5, y - 29, 5, 0.5 + n, '#1a0c38'); if (n > 0.5) l.box(x - 1.5, y - 28 + n * 0.3, 3, n * 0.5, '#dc94a4');
  // A laundry basket, with the sea folded in it.
  l.put('lt ink basket', -21, -23, 42, 25, (p) => {
    p.shadow(0, 0, 21, 2.6, 2.4);
    for (let k = 2; k >= 0; k--) p.fill([-16 + k, -16 - k * 2.2, 15 - k, -17 - k * 2.2, 16 - k, -12, -16 + k, -12], [SEA, POOL, ICE][k], (a, b, u, v) => 5.8 - u - v * 1.6 + Math.sin(a * 0.3 + b) * 0.6, { ink: true, glows: true, edge: 1 }); p.line([-14, -20.5, -8, -19.8, 2, -20.8, 11, -20], SHELL, 7, 2, { glows: true, soft: true });
    p.fill([-19, -14, 19, -14, 16, 0, -16, 0], ROPE, (a, b) => 4.4 + (((a >> 2) + (b >> 2)) % 2 ? 1 : -0.9) - ((a & 3) === 0 || (b & 3) === 0 ? 1 : 0), { ink: true }).box(-20, -15.4, 40, 2.6, ROPE, (a) => (a % 6 < 3 ? 6 : 4), { ink: true });
  }, { dx: x, dy: y });
  arm(2, [x - 10, y - 25, x - 13, y - 17, x - 6 + w(6), y - 15 + w(0, 0.6)], 3.2); arm(3, [x + 10, y - 25, x + 14, y - 18, x + 7 - w(6), y - 16 + w(1, 0.6)], 3.2);
  l.box(x - 14 + ((t * 2) % 26), y - 21.5, 2, 0.5, '#ffffff');
  return { mouth: [x, y - 28], top: y - 64 };
};

const CRAB = ['#300c1c', '#5a1a24', '#8c2e2a', '#bc4a30', '#e06c3c', '#f89858', '#ffc890', '#fff0d0'];
/** Mr. Pinch. A hermit crab, in a shell with more room than anybody needs. */
const crab: Creature = (l, x, y, { t, open, to }) => {
  const up = open === null ? Math.sin(t * 1.4) * 0.5 : open * 1.4;
  l.put('lt pinch shell', -21, -58, 46, 60, (p) => {
    p.shadow(3, 0, 20, 2.6, 2.4);
    p.fill([-14, -16, -15, -32, -9, -47, 2, -55.6, 13, -53, 21, -42, 23, -26, 19, -10, 10, -4, -4, -5], SHELL, (a, b, u, v) => { const [q, r] = [a / S - 5, b / S + 27]; const d = Math.hypot(q, r); const s = Math.log(d + 2) * 2.1 - Math.atan2(r, q) / 6.2832; const f = ((s % 1) + 1) % 1; return 6.4 - u * 2.2 - v * 1.4 - (f < 0.12 ? 2.4 : f < 0.24 ? -0.6 : 0) + (cloud(a / 3, b / 3, 4) - 0.5) * 0.9; }, { ink: true, soft: true });
    p.fill([-14, -16, -15, -32, -9, -47, 2, -55.6, 13, -53, 21, -42, 23, -26, 19, -10, 10, -4, -4, -5], BARN, (a, b) => { const [q, r] = [a / S - 5, b / S + 27]; const d = Math.hypot(q, r); return d > 17 ? 4.6 : 5.4; }, { soft: true, holes: (a, b) => { const [q, r] = [a / S - 5, b / S + 27]; const s = Math.log(Math.hypot(q, r) + 2) * 2.1 - Math.atan2(r, q) / 6.2832; const f = ((s % 1) + 1) % 1; return !(f > 0.5 && f < 0.72 && Math.sin(Math.atan2(r, q) * 13) > 0.1); } });
    // A door, a doorbell, and the sea behind it, leaking a little.
    p.oval(-3, -16, 12.4, 11, PITCH, 1.4, { ink: true }).oval(-3, -14.6, 11, 8.6, SEA, (a, b, _, v) => 1.4 + v * 3.4 + Math.sin(b + a * 0.2) * 0.5, { glows: true }); barnacles(p, 8, -50, 9, 9, 7, 3); weed(p, 14, -14, 4, 12, 5, 1); p.ball(11, -20, 1.3, 1.3, BRASS, { ink: true }, 5);
  }, { dx: x, dy: y });
  for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; l.box(x - 9 + i * 6, y - 8 + u * 8, 1, 1.5, '#8cd8d0', 1 - u * 0.5); }
  for (let i = 0; i < 6; i++) { const d = i < 3 ? -1 : 1; const k = i % 3; const s = Math.sin(t * 3 + i * 1.7) * 0.5; const [a, b] = [x - 4 + d * (5 + k * 1.5), y - 9]; l.line(a, b, a + d * (5 + k * 2), b - 2 + s, '#300c1c', 1, 4).line(a + d * (5 + k * 2), b - 2 + s, a + d * (7 + k * 2.6), y - 0.5, '#300c1c', 1, 4).line(a, b, a + d * (5 + k * 2), b - 2 + s, '#bc4a30', 1, 2).line(a + d * (5 + k * 2), b - 2 + s, a + d * (7 + k * 2.6), y - 0.5, '#e06c3c', 1, 2); }
  const [cx, cy] = [x - 5, y - 15 - up];
  for (const d of [-3.4, 3]) { const e = Math.sin(t * 1.1 + d) * 0.6; l.line(cx + d, cy - 4, cx + d + e, cy - 13, '#300c1c', 1, 4).line(cx + d, cy - 4, cx + d + e, cy - 13, '#f89858', 1, 2); l.put('lt pinch eye', -4, -4, 8, 8, (p) => p.ball(0, 0, 2.8, 2.8, SHELL, { ink: true }, 5.4), { dx: cx + d + e, dy: cy - 15 }); if (blinks(t, 31)) l.box(cx + d + e - 2, cy - 16, 4, 2, '#bc4a30'); else l.box(cx + d + e - 0.5 + to, cy - 16, 1.5, 2, '#10081a'); }
  l.put('lt pinch', -10, -7, 20, 15, (p) => { p.fill([-8, 1, -6.6, -4, 0, -5.8, 6.6, -4, 8, 1, 5, 5.4, -5, 5.4], CRAB, (a, b, u, v) => 5.8 - u * 1.8 - v * 1.8 + (chance(a >> 1, b >> 1, 5) > 0.86 ? 1 : 0), { ink: true, soft: true }); for (const a of [-4.6, -1.6, 1.4, 4.2]) p.dot(a, -3.4, CRAB, 7); }, { dx: cx, dy: cy });
  const n = open === null ? 0 : Math.round(Math.min(1, open) * 5) / 2; l.box(cx - 3, cy + 1.5, 6, 0.5 + n, '#300c1c'); for (const d of [-3, 2.5]) l.box(cx + d + Math.sin(t * 9) * 0.3 * (n ? 1 : 0), cy + 1, 1, 2, '#ffc890');
  const claw = (a: number, b: number, big: number, flip: number, gape: number) => { l.line(cx + flip * 6, cy + 1, a, b + 3, '#300c1c', 1, 6).line(cx + flip * 6, cy + 1, a, b + 3, '#bc4a30', 1, 4); l.put(`lt claw ${big} ${flip} ${gape}`, -9, -13, 18, 18, (p) => void p.fill([-3 * big, 2, -3.8 * big, -3, -2 * big - gape, -9 * big, 0.2, -4 * big, 2 * big + gape, -8 * big, 3.8 * big, -2.6, 3 * big, 2, 0, 3.6], CRAB, (_, __, u, v) => 5.8 - (flip > 0 ? u : 1 - u) * 1.6 - v * 1.2, { ink: true, edge: 1 }), { dx: a, dy: b }); };
  const snap = Math.sin(t * 2.3) > 0.7 || (open ?? 0) > 0.5 ? 1 : 0;
  claw(x - 15, y - 17 - up * 2 - (open ?? 0) * 3, 1.2, -1, snap); claw(x + 7, y - 9 - up, 0.8, 1, 0);
  return { mouth: [cx, cy + 2], top: y - 56 };
};

// ---- What was under it ----

const SLATE = ['#0c1c28', '#14303c', '#1e4850', '#2c6464', '#448478', '#68a48c', '#9cc8a4', '#e0f4cc'];
/** The top of a clock tower. The rest of the town is under the mud, with its lamps on. */
const mayor: Creature = (l, x, y, { t, open, to }) => {
  l.put('lt tower', -25, -74, 50, 78, (p) => {
    p.oval(0, 0, 24, 3.4, MUD, (_, __, ___, v) => 4 - v * 2.4, { ink: true });
    p.box(-17, -46, 34, 46, WHITEWASH, (a, b, u, v) => { const r = Math.floor((b + 200) / 9); const f = (a + 200 + (r % 2) * 9) % 18; return 4.6 - u * 2 - v * 1.2 + ((b + 200) % 9 === 0 || f === 0 ? -1.6 : (b + 200) % 9 === 1 || f === 1 ? 0.7 : 0) + (cloud(a / 6, b / 6, 3) - 0.5) * 1.6; }, { ink: true });
    p.fill([-20, -46, 0, -70, 20, -46], SLATE, (a, b, u) => 5.4 - u * 2.8 + (b % 7 === 0 ? -1.3 : 0) + ((a + (Math.floor(b / 7) & 1) * 5) % 10 === 0 ? -0.8 : 0), { ink: true, edge: 1.2 }).box(-21, -47.4, 42, 3, WHITEWASH, (_, __, u, v) => 6 - u * 1.6 - v * 2, { ink: true, edge: 1 }).line([0, -70, 0, -74], BRASS, 5, 2);
    p.fill([-14, -7, -14, -34, -9.6, -40, 0, -43, 9.6, -40, 14, -34, 14, -7], BRASS, (_, __, u, v) => 5.6 - u * 2 - v, { ink: true, edge: 1.2 }).fill([-12, -8, -12, -33.4, -8, -38.6, 0, -41, 8, -38.6, 12, -33.4, 12, -8], STUFF.lamp, (_, __, u, v) => 5.6 - Math.hypot(u - 0.5, v - 0.3) * 3.4, { glows: true, ink: true });
    // A clock's numbers, on the inside. They're all a quarter past.
    for (const [a, b] of [[0, -39], [-9.4, -30], [9.4, -30], [-9.4, -18], [9.4, -18]]) p.box(a - 0.5, b - 1, 1, 2, PITCH, 3, { glows: true });
  }, { dx: x, dy: y });
  sitter(l, 'eddy', x, y, LOOKS.eddy, [-12, -41, 24, 33], t, open, to, { dy: 13, light: { tint: '#fff4c8', shade: '#5c8cac', rim: '#fff0a0', from: -1 } });
  l.put('lt tower sill', -25, -12, 50, 16, (p) => { p.box(-16, -9, 32, 4, WHITEWASH, (_, __, u, v) => 6.6 - v * 2.4 - u * 1.4, { ink: true, edge: 1 }); p.box(-8, -4.6, 16, 4, BRASS, 5, { ink: true, edge: 1 }).text('MAYOR', 0.25, -2.25, NAVY, 1, { font: 'tiny' }); barnacles(p, -16, -4, 7, 4, 5, 2); barnacles(p, 10, -4, 6, 4, 4, 5); weed(p, -14, -6, 4, 9, 4, 1); }, { dx: x, dy: y });
  l.glow(x, y - 26, 26, '#ffd070', 0.16 + 0.05 * drift(t * 2, 4));
  for (const [i, a] of [-9, 10].entries()) { const u = (t * 0.4 + i * 0.5) % 1; l.box(x + a + Math.sin(u * 7), y - 12 - u * 24, 1, 1, '#d8fff0', 0.8 * (1 - u)); }
  return { mouth: [x, y - 22], top: y - 70 };
};

/** The bow of the ferry before this one, and whoever has been standing at the front of the line. */
const ship: Creature = (l, x, y, { t, open, to }) => {
  l.put('lt hope mast', 8, -72, 8, 44, (p) => void p.box(13, -71, 2, 42, PITCH, (_, __, u) => 6 - u * 3, { ink: true }), { dx: x, dy: y });
  const f = Math.sin(t * 2.2) * 1; l.put('lt hope flag', -1, -71, 16, 12, (p) => void p.fill([13, -70, 1, -69, 2.6, -65, 1, -61, 13, -62], NAVY, (a) => 4.6 + Math.sin(a * 0.5) * 1.2, { ink: true }).oval(8, -65.6, 1.8, 1.8, SHELL, 6), { dx: x, dy: y + Math.round(f) / 2 });
  sitter(l, 'purser', x - 4, y, LOOKS.purser, [-16, -74, 34, 42], t, open, to, { dy: -9, light: { tint: '#d8f8e8', shade: '#4c7cac', rim: '#e8fff0', from: 1 } });
  l.put('lt hope', -25, -38, 52, 42, (p) => {
    p.oval(2, 0, 24, 3.2, MUD, (_, __, ___, v) => 4 - v * 2.4, { ink: true });
    p.fill([-22, -32, 22, -34, 22, 0, -8, 0, -15, -12], PITCH, (a, b, u, v) => 4.8 - u * 1.8 - v * 1.4 + ((b + 200) % 12 === 0 ? -1.5 : (b + 200) % 12 === 1 ? 0.7 : 0) + (cloud(a / 4, b / 9, 5) - 0.5) * 2, { ink: true, edge: 1 }).fill([-22, -32, 22, -34, 22, -21, -19, -20], WHITEWASH, (a, b, u) => 5.4 - u * 1.8 + (cloud(a / 3, b / 9, 4) > 0.64 ? -1.6 : 0), { ink: true }).fill([-19, -20, 22, -21, 22, -18.6, -18, -17.6], STUFF.red, 4).sign('hope', 2, -26.6, NAVY, 1.6);
    p.box(-24, -35.4, 48, 3, BRASS, (_, __, u, v) => 5.8 - u * 1.8 - v * 2, { ink: true, edge: 1 }); barnacles(p, -12, -15, 32, 13, 24, 6); weed(p, 12, -16, 8, 14, 3); weed(p, -10, -14, 4, 11, 6);
    p.oval(-13, -13, 1.8, 1.8, STUFF.night, 1, { ink: true }).line([-13, -11.6, -14, -5], IRON, 5, 2).line([-17, -6, -14, -3.4, -11, -6], IRON, 5, 2);
  }, { dx: x, dy: y });
  // A bell, aboard, that nobody rings. It rings.
  if (t % 12 < 0.3) l.glow(x + 14, y - 46, 8, '#ffe8a0', 0.5);
  return { mouth: [x - 4, y - 44], top: y - 70 };
};

const SPECK = ['#3c5878', '#5c8094', '#84a8ac', '#accac0', '#cee2d0', '#e8f2de', '#faffee', '#ffffff'];
/** Speckled, as tall as a kid, and warm. Something in it has one eye on everybody. */
const egg: Creature = (l, x, y, { t, open, to }) => {
  const beat = Math.max(0, Math.sin(t * 2.4)) ** 6;
  const wide = open === null ? 0 : Math.round(Math.min(1, open) * 4) / 2;
  const shake = t % 7 < 0.5 ? Math.round(Math.sin(t * 50)) / 2 : 0;
  l.put('lt egg', -21, -62, 42, 66, (p) => {
    p.oval(0, 0, 20, 3.2, MUD, (_, __, ___, v) => 4 - v * 2.4, { ink: true });
    p.fill([0, -60, 8, -56, 15, -44, 18, -28, 16, -12, 9, -2.6, 0, -0.6, -9, -2.6, -16, -12, -18, -28, -15, -44, -8, -56], SPECK, (a, b, u, v) => 6.8 - Math.hypot(u - 0.3, v - 0.26) * 4.6 + (cloud(a / 4, b / 4, 5) - 0.5), { ink: true, soft: true });
    for (let i = 0; i < 46; i++) { const a = (chance(i, 1, 4) - 0.5) * 34; const b = -6 - chance(i, 2, 4) * 50; if (Math.hypot(a / 16, (b + 28) / 27) > 0.93) continue; const r = 0.5 + chance(i, 3, 4) ** 3 * 3; p.oval(a, b, r, r * 0.86, SEAGREEN, 2.4 + chance(i, 4, 4) * 1.6); }
  }, { dx: x + shake, dy: y });
  // The crack, and who's in it. It's larger when somebody talks.
  const [cx, cy] = [x + shake, y - 33];
  l.put(`lt egg crack ${wide}`, -16, -12, 34, 26, (p) => { const g = 5 + wide; p.fill([-13, 0, -9, -2 - g * 0.5, -6, -g * 0.5, -3, -3 - g * 0.6, 0, -1.4 - g * 0.6, 4, -3.4 - g * 0.6, 7, -g * 0.5, 10, -2 - g * 0.4, 14, 0.6, 10, g * 0.5, 7, 2 + g * 0.5, 4, 0.6 + g * 0.6, 0, 3 + g * 0.6, -4, 1 + g * 0.6, -7, 2.4 + g * 0.5, -10, g * 0.4], STUFF.night, 0.6, { ink: true }).line([14, 0.6, 17, -4], STUFF.night, 1, 1).line([-13, 0, -15, 5, -13.6, 8], STUFF.night, 1, 1).line([4, -5 - wide, 6, -11], STUFF.night, 1, 1); }, { dx: cx, dy: cy });
  const r = 4 + wide * 0.6; l.glow(cx, cy, 15, '#ffb030', 0.25 + beat * 0.3);
  if (!blinks(t, 17)) { l.put(`lt egg eye ${wide}`, -8, -8, 16, 16, (p) => p.oval(0, 0, r * 1.2, r, BRASS, (a, b, u, v) => 7 - Math.hypot(u - 0.5, v - 0.5) * 6 + Math.sin(Math.atan2(b, a) * 11) * 0.6, { glows: true }), { dx: cx + to * 2, dy: cy }); l.box(cx + to * 2.6 - 0.75, cy - r + 0.5, 1.5, r * 2 - 1, '#0a0614').box(cx + to * 2.6 - 2, cy - 2.5, 1, 1, '#fffbe0'); }
  l.put('lt egg weed', -22, -14, 44, 17, (p) => { for (const a of [-16, -10, -3, 5, 11, 17]) weed(p, a, 1, 5, 10 - Math.abs(a) * 0.1, a + 30, -1, a % 2 ? WEED : SEAGREEN); }, { dx: x, dy: y });
  return { mouth: [cx, cy], top: y - 60 };
};

export const neighbors: Record<string, Creature> = { gull, diver, clerk, octopus, crab, mayor, ship, egg };
