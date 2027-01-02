/** The nave: 480 by 136. Nine hundred years of quiet, seven colors on the floor, and one violet fire that nobody admits to lighting. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { type Arch, BRONZE, FLAG, INDOORS, INK, LEAD, OAK, PANES, SILK, SILVER, STONE, VELLUM, VELVET, archway, around, ashlar, candle, flags, flicker, leaded, motes, opening, passage, pier, reflect, rose, sconce, wall } from './stone.ts';
import { waiting } from './things.ts';

const OUT_DOOR: Arch = { x: 32, base: 104, half: 15, spring: 62, rise: 21 };
const BOOKS: Arch = { x: 344, base: 104, half: 15, spring: 62, rise: 21 };
const GATE: Arch = { x: 420, base: 104, half: 22, spring: 68, rise: 22 };
const GLASS: Arch = { x: 240, base: 104, half: 14, spring: 82, rise: 12 };
const NICHE: Arch = { x: 464, base: 103, half: 11, spring: 66, rise: 11 };
const VIOLET = ['#3a1478', '#6030b4', '#9058e0', '#c08af8', '#e4c0ff', '#fceaff', '#ffffff'];

/** A tall blind arch, and the dark it's been holding up. */
function bay(p: Paint, x: number, half: number, seed: number): void {
  const a: Arch = { x, base: 104, half, spring: 34, rise: half * 1.15 };
  p.fill(opening(a), STONE, (_, __, ___, v) => 2.5 + v * 0.5, { grain: ashlar(17, 52, seed) }).wear(x - half, 0, half * 2, 104, -0.9, 30, seed, 0.5);
  p.tone(opening(a), (q, r) => { const o = -around(a, q / S, r / S)[0]; return o < 6 ? -1.6 + o * 0.26 : 0; });
  archway(p, a, 5, STONE, { mid: 3.6, steps: 2, seed, stones: 7 });
}
/** A narrow window, leaded in two blues, with the night behind it. */
function lancet(p: Paint, x: number, top: number, base: number, half: number, seed: number): void {
  const a: Arch = { x, base, half, spring: top + half * 1.5, rise: half * 1.5 };
  const cold = [SILK, ['#1c1a4c', '#2c2a6c', '#44428c', '#6460ac', '#8c88c8', '#b8b4e0', '#e8e4f8'], ['#123050', '#1c4a6c', '#2c6a88', '#4c909c', '#80b8b4', '#c0e0d0', '#f4fff0']];
  leaded(p, opening(a), (i, j) => cold[Math.floor(chance(i, j, seed) * 3)], { size: 5, mid: 2.8, seed }); archway(p, a, 3, STONE, { mid: 4, steps: 1, seed, sill: true, stones: 5 });
}

/** The lectern, by its middle: an eagle's worth of oak, and the wax of everybody who ever read at it. */
export function lectern(p: Paint): void {
  const x = 160;
  p.shadow(x + 3, 105, 17, 3, 2.6);
  p.fill([x - 12, 104, x - 10, 100, x + 10, 100, x + 12, 104], OAK, (_, __, u, v) => 5.4 - u * 2 - v, { ink: true, edge: 1 }).fill([x - 7, 100, x - 5, 96, x + 5, 96, x + 7, 100], OAK, (_, __, u) => 5 - u * 2.4, { ink: true, edge: 1 });
  p.fill([x - 3.4, 96, x - 2.6, 90, x - 4.6, 84, x - 2.6, 78, x + 2.6, 78, x + 4.6, 84, x + 2.6, 90, x + 3.4, 96], OAK, (q, r, u) => 6 - u * 3.6 + Math.sin((q + r) * 0.8) * 0.7, { ink: true });
  for (const d of [-1, 1]) p.fill([x + d * 2, 80, x + d * 9, 74, x + d * 12, 73, x + d * 9, 77.4, x + d * 3, 84], OAK, d < 0 ? 5.2 : 3.6, { ink: true, edge: 1 });
  p.fill([x - 15, 74, x - 13, 66, x + 13, 66, x + 15, 74], OAK, (q, r, u, v) => 5.8 - u * 1.4 - v * 1.2 + (cloud(q / 20, r / 1.4, 5) > 0.62 ? -0.9 : 0), { ink: true, edge: 1.2 }).box(x - 15.6, 73.4, 31.2, 3, OAK, (_, __, u, v) => 6 - u * 2 - v * 2.4, { ink: true });
  p.fill([x - 9.4, 72.6, x - 8, 67, x + 8, 67, x + 9.4, 72.6], VELVET, (q, r, u, v) => 4.6 - u * 1.2 + v * 0.8 + (cloud(q / 5, r / 2, 3) - 0.5) * 1.6, { ink: true, edge: 1 }); for (const d of [-1, 1]) p.ball(x + d * 9.4, 73, 1.1, 1.3, STUFF.gold, { ink: true }, 5);
  for (const [a, h] of [[-13, 8], [13, 6]]) { candle(p, x + a, 67, h, 3, { power: 0.42 }); p.line([x + a, 74, x + a + 0.5, 79 + h * 0.5], VELLUM, 5, 2).line([x + a + 1.5, 75, x + a + 1.5, 78], VELLUM, 6, 1); }
}
function brazier(p: Paint): void {
  const x = 128;
  p.shadow(x + 2, 105, 17, 3, 2.6);
  for (const [a, b] of [[-13, 104], [13, 104], [1, 105]]) p.line([x + a * 0.5, 86, x + a * 0.55, 92, x + a * 0.84, 99, x + a, b], BRONZE, 0, 6, { soft: true }).line([x + a * 0.5, 86, x + a * 0.55, 92, x + a * 0.84, 99, x + a, b], BRONZE, a < 0 ? 5.2 : a > 5 ? 3 : 4.4, 4, { soft: true }).ball(x + a, b, 2, 1.5, BRONZE, { ink: true }, 4.4);
  p.box(x - 9, 95, 18, 1.5, BRONZE, 4.6, { ink: true });
  p.fill([x - 15, 80, x - 12, 86, x - 5, 89.6, x + 5, 89.6, x + 12, 86, x + 15, 80], BRONZE, (q, _, u, v) => 5.6 - Math.abs(u - 0.3) * 4 - v * 0.8 + (q % 13 === 0 ? -0.8 : 0), { ink: true, edge: 1 }).oval(x, 80, 16, 2.9, BRONZE, (_, __, u) => 6.2 - u * 2.2, { ink: true, edge: 1 }).oval(x, 80, 13.4, 1.9, INK, (q, r) => 1 + (cloud(q / 2, r, 3) > 0.5 ? 2 : 0), { ink: true });
  for (let i = 0; i < 18; i++) p.dot(x - 11 + chance(i, 1, 3) * 22, 79.6 + chance(i, 2, 3) * 1.4, VIOLET, 2 + chance(i, 3, 3) * 3, true);
  p.fill([x - 9, 80, x - 10, 75, x - 7, 70, x - 6, 74, x - 3, 63, x, 69, x + 2, 65, x + 4, 72, x + 7, 69, x + 9.6, 76, x + 8, 80], VIOLET, (_, __, u, v) => 0.8 + v * 4.4 + (1 - Math.abs(u - 0.5) * 2) * 1.6, { glows: true, soft: true });
  p.lamp(x, 74, 66, '#a060ff', 0.95, 1, 1.8).lamp(x, 74, 24, '#e0b0ff', 0.6, 1, 1).lamp(x, 110, 60, '#9458f0', 0.7, 0.3, 1.5);
}
/** The iron star, in its wheel. There's a hollow in the palm of it. */
function grate(p: Paint): void {
  const [x, y] = [GATE.x, 80];
  const inside = (q: number, r: number) => around(GATE, q / S, r / S)[0] < 0;
  for (let k = 0; k < 14; k++) { const q = (k / 14) * 6.2832 + 0.224; p.line([x + Math.cos(q) * 11, y + Math.sin(q) * 11, x + Math.cos(q) * 40, y + Math.sin(q) * 40], LEAD, 0, 4); }
  p.fill(opening(GATE), INK, 0, { holes: () => true });
  for (let k = 0; k < 14; k++) { const q = (k / 14) * 6.2832 + 0.224; for (let d = 11; d < 40; d += 0.4) { const [a, b] = [x + Math.cos(q) * d, y + Math.sin(q) * d]; if (inside(a * S, b * S)) p.dot(a, b, LEAD, 5.6).dot(a + 0.5, b, LEAD, 4.4); } }
  for (const r of [20, 11.5]) { const pts: number[] = []; for (let k = 0; k <= 30; k++) pts.push(x + Math.cos(k * 0.20944) * r, y + Math.sin(k * 0.20944) * r); p.line(pts, LEAD, 0, 6).line(pts, LEAD, (a, b) => 5.4 - ((a / S - x) + (b / S - y)) / r, 4); }
  const star: number[] = []; for (let k = 0; k < 14; k++) { const q = (k / 14) * 6.2832 - 1.5708; const r = k % 2 ? 5.4 : 12.4; star.push(x + Math.cos(q) * r, y + Math.sin(q) * r); }
  p.fill(star, BRONZE, (a, b) => { const q = Math.atan2(b / S - y, a / S - x); return 4.6 + (Math.sin(q * 7 + 3.1) > 0 ? 1.1 : -0.9) - ((a / S - x) + (b / S - y)) * 0.05; }, { ink: true, edge: 0.8 }).oval(x, y, 4.2, 4.2, BRONZE, 6, { ink: true }).oval(x, y, 3.1, 3.1, INK, (_, __, _u, v) => 0.4 + v * 2, { ink: true });
}
/** Down. */
const below = (p: Paint, open: boolean): void => { p.fill(opening(GATE), INK, (_, __, u, v) => 0.6 + (1 - Math.abs(u - 0.5) * 2) * (1 - v) * 1.2); for (let k = 0; k < 6; k++) { const y = 99 - k * 4.4; p.box(GATE.x - 20 + k * 1.6, y, 40 - k * 3.2, 4.4, STONE, (q, r, u, v) => (open ? 4 : 3) - k * 0.5 - v * 2.2 - Math.abs(u - 0.5) + (cloud(q / 4, r, k) - 0.5), { edge: 1 }); } if (open) p.lamp(GATE.x, 96, 26, '#7ca8ff', 0.5, 0.8, 1.4); };

/** Where each pane of the rose falls: the window, lying down. */
const stain = (k: number): [number, number] => [240 - Math.sin((k / 7) * 6.2832) * 34, 117 + Math.cos((k / 7) * 6.2832) * 7.5];
/** The pool of color under the rose: seven stains on the stone, one of them nearly clear. */
function colors(p: Paint): void {
  for (let k = 0; k < 7; k++) { const [x, y] = stain(k); p.lamp(x, y, 15, PANES[k][4], 1.1, 0.36, 2.2); p.oval(x, y, 7.5, 2.6, PANES[k], 3.2, { holes: (q, r) => { const d = Math.hypot((q / S - x) / 7.5, (r / S - y) / 2.6); return cloud(q / 4, r / 1.6, k) < 0.3 + d * 0.45 || ((q - r * 2 + 400) % 9) === 0; } }); }
}

export const nave: Art = {
  air: 'nave', light: INDOORS,
  lamps: [{ x: 128, y: 74, r: 66, color: '#a868ff', power: 0.8 }, { x: 160, y: 60, r: 40, color: '#ffb860', power: 0.4 }, { x: 73, y: 58, r: 50, color: '#ffa850', power: 0.5 }, { x: 312, y: 58, r: 46, color: '#ffa850', power: 0.5 }, { x: 372, y: 58, r: 46, color: '#ffa850', power: 0.5 }, { x: 240, y: 60, r: 70, color: '#c8d4ff', power: 0.35 }],
  layers: [{ depth: 1, paint: (p) => {
    p.air('#e8dcf4', '#4e4898');
    wall(p, 0, 0, 480, 105, STONE, { mid: 2.6, seed: 4 });
    for (const [i, [x, h]] of ([[38, 42], [141, 40], [240, 41], [338, 40], [438, 42]] as const).entries()) bay(p, x, h, i + 3);
    lancet(p, 74, 10, 54, 9, 3); lancet(p, 306, 10, 46, 7, 5); lancet(p, 424, 6, 34, 8, 8); lancet(p, 128, 12, 50, 8, 9); lancet(p, 156, 12, 50, 8, 12);
    // The string course, with a knot in it every so often.
    for (const [a, b] of [[186, 212], [268, 294]]) p.box(a, 62, b - a, 2.5, STONE, (_, __, ___, v) => 5 - v * 2.4, { ink: true });
    passage(p, OUT_DOOR, { far: '#4838a0', lit: 1.5 }); archway(p, OUT_DOOR, 7, STONE, { mid: 4.2, steps: 3, seed: 2, stones: 6 });
    passage(p, BOOKS, { far: '#4838a0', lit: 1.2 }); archway(p, BOOKS, 7, STONE, { mid: 4.2, steps: 3, seed: 7, stones: 6 });
    below(p, false); grate(p); archway(p, GATE, 7, STONE, { mid: 4.1, steps: 3, seed: 5, stones: 6 });
    // Charts of stars, rolled up, in a niche: every sky there has been since the roof went on.
    p.fill(opening(NICHE), OAK, (_, __, u, v) => 1.6 - u + v * 0.4);
    for (let r = 0; r < 4; r++) { const y = 69 + r * 8.6; for (let k = 0; k < 4; k++) { const q = 456 + k * 5.2; const c = ([VELLUM, SILK, VELLUM, VELVET] as const)[(k + r * 3) % 4]; p.ball(q, y + 4.6, 2.5, 2.6, c, { ink: true }, 4.2).oval(q, y + 4.6, 0.9, 0.9, INK, 1); if ((k + r) % 3 === 0) p.line([q - 1, y + 7, q - 0.4, y + 9], STUFF.red, 5, 2); } p.box(453, y + 7.4, 22, 1.8, OAK, (_, __, u, v) => 6 - v * 2.4 - u * 1.4, { ink: true }); }
    archway(p, NICHE, 4, STONE, { mid: 4.2, steps: 2, seed: 6, stones: 5 }); p.box(447, 102, 33, 3, OAK, (_, __, u) => 5.4 - u * 2, { ink: true });
    p.fill([457, 66, 457, 60, 460, 57.4, 468, 57.4, 471, 60, 471, 66], VELLUM, (q, r, u, v) => 5 - u - v + (chance(q >> 1, r >> 1, 5) > 0.86 ? -2.6 : 0), { ink: true });
    flags(p, 480, 104, FLAG, { mid: 2.9, seed: 9, shine: 1.5, to: 240 });
    for (const x of [92, 190, 290, 380]) pier(p, x, 30, 105, x === 380 ? 12 : 15, STONE, { mid: 3.6, seed: x });
    for (const x of [92, 190, 290, 380]) for (const d of [-1, 1]) p.line([x, 31, x + d * 3, 18, x + d * 11, 7, x + d * 22, -2], STONE, 1, 7, { soft: true }).line([x, 31, x + d * 3, 18, x + d * 11, 7, x + d * 22, -2], STONE, d < 0 ? 4.6 : 3.4, 5, { soft: true }).line([x - 0.5, 31, x + d * 3 - 0.5, 18, x + d * 11 - 0.5, 7, x + d * 22 - 0.5, -2], STONE, 5.6, 1, { soft: true });
    // The rose, and the door under it that isn't one.
    rose(p, 240, 33, 30);
    p.fill(opening(GLASS), SILVER, (q, r, _u, v) => { const k = Math.floor((q / S - 226) / 7); return 1.4 + v * 1 + (Math.abs((q + r) % 34 - 8) < 3 ? 2 : 0) + (chance(k, Math.floor(r / 22), 5) - 0.5) * 1.6 + (cloud(q / 5, r / 9, 4) - 0.5) * 1.4; }, { glows: true });
    for (let i = 0; i < 5; i++) p.fill([229 + i * 4.6, 103, 229.4 + i * 4.6, 96 - (i % 2) * 2, 230.6 + i * 4.6, 92.6 - (i % 2) * 2, 232 + i * 4.6, 96 - (i % 2) * 2, 232.4 + i * 4.6, 103], SILK, (_, __, ___, v) => 3.4 - v * 2, { glows: true });
    for (const d of [-7, 0, 7]) p.box(240 + d - 0.5, 70, 1, 34, LEAD, 3, { glows: false }); for (const y of [80, 92]) p.box(226, y, 28, 1, LEAD, 3.6); archway(p, GLASS, 4.4, SILVER, { mid: 4.4, steps: 2, seed: 4, stones: 5 });
    for (const x of [71, 312, 369]) sconce(p, x, 68, 0.6);
    brazier(p); lectern(p);
    reflect(p, 128, 107, 11, 20, VIOLET, 3.4); reflect(p, 71, 107, 5, 16, STUFF.lamp, 2.2); reflect(p, 312, 107, 5, 16, STUFF.lamp, 2.2); reflect(p, 369, 107, 5, 16, STUFF.lamp, 2.2);
    p.lamp(240, 34, 50, '#dcd8ff', 0.3, 1, 0.8); colors(p);
    p.wash('#05030f', (x, y) => 0.5 * Math.max(0, (y - 116) / 26) + 0.55 * Math.max(0, (20 - y) / 30) * (Math.abs(x - 240) < 34 ? 0.2 : 1) + 0.4 * Math.max(0, 1 - Math.min(x, 480 - x) / 36));
  } }],
  objects: {
    lectern: () => {}, ...waiting(160, 61.5),
    sanctumGate: (p) => { below(p, true); for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { const a = GATE.x + d * (21 - k * 1.3); p.line([a, 103, a, 64 + k * 3], LEAD, 5 - k * 0.8, 2); } for (const d of [-1, 1]) p.line([GATE.x + d * 21, 74, GATE.x + d * 17, 77], LEAD, 5, 3).line([GATE.x + d * 21, 96, GATE.x + d * 17, 98], LEAD, 5, 3); },
  },
  live: (l, t, on) => {
    flicker(l, t, 128, 80, 2.1, ['#7c38e0', '#c48cff', '#fbe8ff']); flicker(l, t, 122, 80, 1.2, ['#6430c8', '#a870f4', '#f0d0ff']); flicker(l, t + 9, 134, 80, 1.3, ['#6430c8', '#a870f4', '#f0d0ff']); l.glow(128, 74, 46, '#9050ff', 0.2 + 0.1 * drift(t * 3, 1));
    for (let i = 0; i < 6; i++) { const u = (t * 0.22 + i / 6) % 1; l.dot(128 + Math.sin(i * 3 + u * 5) * (4 + u * 7), 70 - u * 44, '#dca8ff', 1 - u); }
    for (const [x, y] of [[147, 58.5], [173, 60.5], [71, 59.5], [312, 59.5], [369, 59.5]]) flicker(l, t, x, y, 0.8);
    // The seven panes on the floor breathe as the moon goes by clouds.
    const c = 0.55 + 0.45 * drift(t * 0.22, 6);
    for (let k = 0; k < 7; k++) l.glow(...stain(k), 13, PANES[k][4], 0.32 * c, 0.34);
    l.beam(222, 22, 258, 22, 292, 128, 188, 128, '#8c90e0', 0.06 * c);
    // Somebody in the glass, going the same way as you, a little behind.
    const g = (t * 0.35) % 9; if (g < 4) { const x = 229 + g * 5.4; l.box(x, 88, 2, 15, '#1c1c48', 0.6 * Math.sin((g / 4) * Math.PI)).box(x + 0.25, 85.5, 1.5, 2.5, '#1c1c48', 0.6 * Math.sin((g / 4) * Math.PI)); }
    if (on.sanctumGate) l.glow(420, 98, 22, '#80a8ff', 0.18 + 0.08 * Math.sin(t * 0.9));
  },
  over: (l, t) => motes(l, t, 196, 30, 90, 90, 26, '#f4ecff', 0.8),
};
