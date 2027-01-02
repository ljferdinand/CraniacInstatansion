/** The cloister: 480 by 136. Arches with no roof over them, the sea through every one, and the west front of the Abbey with a candle on each side of its door. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, rough } from '../../paint.ts';
import { drift } from '../../live.ts';
import { type Art, grass } from '../art.ts';
import { type Arch, BRONZE, FLAG, INK, LEAD, MOSS, NIGHTSEA, OAK, OUT, PALE, PANES, SILVER, STONE, archway, around, ashlar, bushes, flags, flicker, glitter, ivy, leaded, moonOn, motes, opening, passage, pier, sconce, silverSea, vesperSky } from './stone.ts';

const MOON = [64, 25] as const;
/** The same sky, an hour before, and then at last. */
const SKIES: { high?: Stuff; low?: Stuff; bank?: Stuff; sea: Stuff }[] = [
  { sea: NIGHTSEA },
  { high: ['#171338', '#241a4c', '#382560', '#523374', '#704484', '#90588e', '#b07094', '#cc8a98'], low: ['#cc8a98', '#dc9c96', '#eab096', '#f4c498', '#fad8a4', '#fee8ba', '#fff4d4', '#ffffff'], bank: ['#2c1e50', '#4a2c68', '#74407c', '#a05a88', '#cc7c8c', '#eca48e', '#fcd0a0', '#fff4d0'], sea: ['#1c1a48', '#2e2860', '#4a3c7a', '#705690', '#a07898', '#d0a098', '#f4cca0', '#fff6d4'] },
  { high: ['#3c4a98', '#5864ac', '#7c80bc', '#a49cc4', '#c8b4c4', '#e6c8bc', '#f8d8b0', '#fee4ac'], low: ['#fee4ac', '#ffe4a0', '#ffe494', '#ffe890', '#ffee9c', '#fff4b4', '#fffad4', '#ffffff'], bank: ['#8c6ca4', '#b080a8', '#d698a4', '#f0b49c', '#fccc98', '#ffe2a4', '#fff4c8', '#ffffff'], sea: ['#34508c', '#4c6ca0', '#7090b0', '#a0b0b4', '#d4ccac', '#f8e0a0', '#fff2b8', '#ffffff'] },
];
const SUN = [150, 74] as const;

/** A bay of the arcade: two lights, a ring over them, and the wall they stand on. */
function bay(p: Paint, x: number, wide: number, whole: boolean, seed: number): void {
  const a: Arch = { x, base: 92, half: wide / 2 - 4, spring: 66, rise: 17 };
  const [t, c] = [a.half / 2 - 0.3, 59.5];
  const in_ = (q: number, r: number, k: Arch) => around(k, q, r)[0];
  const lights: Arch[] = [-1, 1].map((d) => ({ x: x + d * (t + 0.6), base: 92, half: t - 0.6, spring: 73, rise: 8 }));
  // Tracery: whatever isn't a light or the ring.
  p.fill(opening(a, 0.5), PALE, (q, r) => { const e = Math.min(...lights.map((k) => Math.abs(in_(q / S, r / S, k))), Math.abs(Math.hypot(q / S - x, r / S - c) - 4.6)); return Math.max(3.7, 5.8 - e * 1.3) - (q / S - x) * 0.05 + (cloud(q / 4, r / 4, seed) - 0.5); }, { holes: (q, r) => {
    const [X, Y] = [(q + 0.5) / S, (r + 0.5) / S];
    if (!whole && Y < 74 + cloud(q / 9, 1, seed) * 18 && cloud(q / 11, r / 11, seed) > 0.3) return true;
    return lights.some((k) => in_(X, Y, k) < 0) || Math.hypot(X - x, Y - c) < 4.2;
  } });
  archway(p, a, 4.6, PALE, { mid: 4.3, steps: 2, seed, stones: 5 });
}
/** Where the arcade still stands, and where it's given up. */
const broken = (x: number) => 46 + 2.5 * cloud(x / 6, 1, 3) + 26 * Math.max(0, Math.min(1, (x - 196) / 10)) * (x < 262 ? 1 : 0) + 5 * Math.max(0, (x - 262) < 0 ? 0 : 1) * cloud(x / 5, 2, 4) + (x < 14 ? (14 - x) * 1.3 : 0);

export function sundial(p: Paint, x: number): void {
  p.shadow(x + 3, 105, 17, 3, 2.4);
  p.box(x - 10, 100, 20, 4, PALE, (_, __, u, v) => 5.6 - u * 2 - v * 1.6, { ink: true, edge: 1 }).box(x - 7.5, 97, 15, 3, PALE, (_, __, u) => 5.4 - u * 2.4, { ink: true, edge: 1 });
  p.fill([x - 5.4, 97, x - 4, 92, x - 4.4, 84, x - 6.4, 79, x + 6.4, 79, x + 4.4, 84, x + 4, 92, x + 5.4, 97], PALE, (_q, _r, u) => 5.8 - u * 3.2 + Math.sin(u * 15) * 0.7, { ink: true, grain: rough(0.8, 3, 4) });
  p.box(x - 9.5, 76, 19, 3.4, PALE, (_, __, u, v) => 5.8 - u * 2 - v * 1.6, { ink: true, edge: 1 }).oval(x, 74.4, 12.5, 3.4, PALE, (_, __, u) => 5.4 - u * 1.6, { ink: true, edge: 1 }).oval(x, 73.6, 11.5, 2.8, SILVER, (q, r) => 4.6 - ((q / S - x) + (r / S - 73.6)) * 0.07 + (Math.round((Math.atan2((r / S - 73.6) * 4, q / S - x) / 6.2832 + 1) * 24) % 2 === 0 && Math.hypot((q / S - x) / 11.5, (r / S - 73.6) / 2.8) > 0.72 ? -2.4 : 0));
  // The gnomon, and a shadow that doesn't belong to any sun.
  p.tone([x - 4, 74, x + 9, 72.4, x + 9, 73.6], -2.4).fill([x - 6, 73.8, x + 5, 64, x + 5, 73.8], BRONZE, (_, __, u, v) => 6 - u * 1.4 - v, { ink: true, edge: 1.3, holes: (q, r) => q / S - x > 0 && q / S - x < 3.4 && r / S > 70 && r / S < 73 });
}
export function bells(p: Paint, x: number): void {
  p.shadow(x + 4, 104, 15, 3, 2.4);
  p.box(x - 8, 99, 16, 5, STONE, (_, __, u, v) => 5.2 - u * 2 - v * 1.5, { ink: true, edge: 1 }).box(x - 2.5, 50, 5, 50, OAK, (q, r, u) => 6 - u * 3.4 + (cloud(q / 1.6, r / 24, 3) - 0.5) * 2, { ink: true }).fill([x - 3.6, 50, x, 46, x + 3.6, 50], LEAD, (_, __, u) => 6 - u * 3, { ink: true });
  for (const d of [-1, 1]) p.line([x + d * 3, 66, x + d * 9, 57.5], OAK, 0, 5).line([x + d * 3, 66, x + d * 9, 57.5], OAK, d < 0 ? 5.4 : 3.6, 3);
  p.box(x - 15.5, 54, 31, 4, OAK, (q, _, u, v) => 6 - v * 2.4 - u + (cloud(q / 20, 1, 2) - 0.5) * 1.6, { ink: true, edge: 1 }); for (const d of [-13, -2, 11]) p.dot(x + d, 55.6, LEAD, 1).dot(x + d + 0.5, 55.6, LEAD, 6);
  for (const d of [-1, 1]) {
    const c = x + d * 10.5;
    p.box(c - 0.5, 58, 1, 3, LEAD, 5, { ink: true }).ball(c, 75.4, 1.5, 1.6, LEAD, { ink: true }, 4.6);
    p.fill([c - 1.8, 61, c + 1.8, 61, c + 3.2, 63, c + 3.8, 69, c + 5.6, 73.4, c - 5.6, 73.4, c - 3.8, 69, c - 3.2, 63], BRONZE, (_, b, u) => 6.4 - Math.abs(u - 0.28) * 5 + (b === 134 || b === 143 ? -1.2 : b === 135 || b === 144 ? 0.8 : 0), { ink: true, edge: 1 });
  }
}
/** It hasn't run for longer than the Keeper has been the Keeper. */
export function fountain(p: Paint, x: number): void {
  p.shadow(x + 2, 103, 42, 4, 2.6);
  // The basin, its rim in stones.
  p.fill([x - 35, 92, x - 33, 100, x - 24, 104, x, 105.6, x + 24, 104, x + 33, 100, x + 35, 92], PALE, (q, r, u, v) => 5 - u * 2.2 - v * 1.3 + (Math.round(q - x * S + Math.sin(r) * 0.4 + 200) % 19 === 0 ? -1.6 : 0), { ink: true, grain: rough(0.9, 3, 3) });
  p.oval(x, 92, 36, 6.4, PALE, (q, r) => { const k = Math.floor((Math.atan2((r / S - 92) * 5, q / S - x) / 6.2832 + 1) * 26); return 5.4 - (q / S - x) * 0.03 + (chance(k, 1, 5) - 0.5) * 1.4; }, { ink: true, edge: 1.2 });
  p.oval(x, 92.4, 31.5, 4.8, INK, (q, r, _u, v) => 1 + v * 2.6 + (cloud(q / 8, r / 2, 3) > 0.62 ? 1.6 : 0), { ink: true });
  for (let i = 0; i < 26; i++) { const q = chance(i, 1, 9) * 6.28; const d = chance(i, 2, 9) ** 0.5; p.dot(x + Math.cos(q) * d * 28, 92.6 + Math.sin(q) * d * 3.6, MOSS, 3 + chance(i, 3, 9) * 3); }
  // A stem, a bowl, a smaller bowl, and a pinecone that used to be wet.
  p.fill([x - 7, 93, x - 5, 89, x - 3, 86, x - 3.6, 81, x - 2.4, 78, x + 2.4, 78, x + 3.6, 81, x + 3, 86, x + 5, 89, x + 7, 93], PALE, (_, r, u) => 6 - u * 3.6 + Math.sin(r * 0.7) * 0.6, { ink: true });
  p.fill([x - 17, 73, x - 14, 77, x - 6, 79.6, x + 6, 79.6, x + 14, 77, x + 17, 73], PALE, (q, _, u, v) => 5.6 - u * 2.4 - v * 1.6 + Math.sin(q * 0.42) * 0.7, { ink: true }).oval(x, 73, 17.5, 2.6, PALE, (_, __, u) => 6.4 - u * 2, { ink: true, edge: 1 }).oval(x, 73.3, 14.5, 1.5, INK, 2);
  p.fill([x - 3, 73, x - 2, 69, x - 2.4, 65, x + 2.4, 65, x + 2, 69, x + 3, 73], PALE, (_, __, u) => 6 - u * 3.4, { ink: true }).fill([x - 9, 61.6, x - 7, 64.4, x + 7, 64.4, x + 9, 61.6], PALE, (_, __, u, v) => 5.8 - u * 2.4 - v, { ink: true }).oval(x, 61.4, 9, 1.7, PALE, (_, __, u) => 6.4 - u * 2, { ink: true });
  p.fill([x - 2.6, 61, x - 3.4, 56, x, 50, x + 3.4, 56, x + 2.6, 61], PALE, (q, r, u) => 6 - u * 3 + ((q + r) % 5 === 0 || (q - r + 400) % 5 === 0 ? -1.2 : 0), { ink: true });
  for (const [a, b, h] of [[-15, 77, 11], [-11, 78.6, 7], [13, 77.6, 13], [8, 79.4, 5]]) ivy(p, [x + a - 2, b - 3, x + a + 2, b - 3], h, 5 + a, MOSS, 3.6);
}
/** The stone with a small sun on it that says which way is home. */
function milestone(p: Paint, x: number): void {
  p.shadow(x + 2, 105, 20, 3, 2.4);
  p.fill([x - 13, 104, x - 14, 90, x - 11, 83, x - 5, 80, x + 5, 80, x + 11, 83, x + 14, 90, x + 13, 104], PALE, (_, __, u, v) => 5.2 - u * 2 - v * 0.8, { ink: true, edge: 1.3, grain: rough(1.4, 4, 6) });
  for (let k = 0; k < 12; k++) { const q = (k / 12) * 6.2832; p.line([x + Math.cos(q) * 4.6, 90 + Math.sin(q) * 4.6, x + Math.cos(q) * (k % 2 ? 6.4 : 8), 90 + Math.sin(q) * (k % 2 ? 6.4 : 8)], PALE, 1, 2); }
  p.oval(x, 90, 3.6, 3.6, PALE, 1.2).oval(x + 0.25, 90.25, 3, 3, PALE, (_, __, u, v) => 4.4 + u + v, {}); for (const [a, w] of [[-7, 5], [0, 6], [8, 3]]) p.box(x + a - 1, 100, w, 0.5, PALE, 1);
  ivy(p, [x - 14, 98, x - 9, 103], 4, 4); ivy(p, [x + 8, 84, x + 13, 92], 8, 8);
}

const NAVE: Arch = { x: 332, base: 104, half: 18, spring: 66, rise: 27 };
const GATE: Arch = { x: 408, base: 104, half: 14, spring: 68, rise: 17 };
const STAIR: Arch = { x: 456, base: 104, half: 12, spring: 56, rise: 19 };

/** All of it, at one of three hours. Only the first has lamps: the others lie over it. */
function yard(p: Paint, hour: 0 | 1 | 2): void {
  p.air('#dcd6f2', '#5c56a6');
  const sky = SKIES[hour];
  vesperSky(p, 480, 84, { moon: hour === 2 ? null : MOON, stars: hour ? (hour === 1 ? 0.25 : 0) : 1.2, glow: 1.1, ...sky });
  if (hour === 2) { p.oval(SUN[0], SUN[1], 15, 15, ['#ffe8a0', '#fff0b4', '#fff8d4', '#ffffff'], (_, __, u, v) => 7 - Math.hypot(u - 0.5, v - 0.5) * 6, { glows: true }); } else moonOn(p, MOON[0], MOON[1], 13);
  silverSea(p, 480, 80, 98, { moon: hour ? SUN[0] : MOON[0], end: 104, stuff: sky.sea, lit: hour ? 1.3 : 1 });
  // Headlands, a long way off.
  p.box(0, 70, 480, 11, hour ? ['#3c2c60', '#54407a', '#705690', '#9070a0'] : ['#0c0a24', '#141034', '#1e1846', '#2c235c', '#3e3272'], (x, y) => 3.4 - (y - 140) * 0.1 + (cloud(x / 6, y / 3, 3) - 0.5) * 1.6, { holes: (x, y) => y / S < 81 - 9 * Math.max(0, cloud(x / 90, 1, 8) - 0.42) * 2.6 });
  p.air(hour ? '#fff0dc' : '#dcd6f2', hour ? '#8c70b0' : '#5c56a6');
  // The garth wall.
  p.box(0, 90, 292, 15, PALE, (_, __, ___, v) => 4.3 - v * 1.4, { grain: ashlar(12, 40, 6) }).box(0, 88.5, 292, 3, PALE, (x, _, __, v) => 5.8 - v * 2.4 + (cloud(x / 12, 1, 3) - 0.5), { ink: true }).fall(0, 91.5, 292, 3, -1.4, 0);
  for (const [i, x] of [22, 64, 106, 148].entries()) bay(p, x, 42, i !== 0, i + 2);
  bay(p, 276, 30, false, 9);
  // The wall over the arches, in courses, with its top gone.
  const open = (x: number, y: number) => [22, 64, 106, 148].some((c) => around({ x: c, base: 92, half: 17, spring: 66, rise: 17 }, x, y)[0] < 4.5) || around({ x: 276, base: 92, half: 11, spring: 66, rise: 17 }, x, y)[0] < 4.5;
  p.box(0, 40, 292, 50, PALE, (x, y) => 4 - (y / S - 46) * 0.03 + (y / S - broken(x / S) < 1 ? 1.8 : 0), { grain: ashlar(12, 38, 9), holes: (x, y) => y / S < broken(x / S) || open((x + 0.5) / S, (y + 0.5) / S) || (x / S > 190 && x / S < 262) });
  for (const x of [1, 43, 85, 127, 169]) { p.box(x - 3, 62, 6, 30, PALE, (q, r, u) => 6 - u * 3.4 + (r % 31 === 0 ? -1.4 : 0) + (cloud(q / 3, r / 9, 4) - 0.5), { ink: true }); p.fill([x - 3, 64, x - 5, 58.5, x + 5, 58.5, x + 3, 64], PALE, (q, _r, u) => 6 - u * 2.6 + Math.sin(q * 1.1) * 0.8, { ink: true }).box(x - 5.4, 57, 10.8, 2, PALE, (_, __, u) => 6.4 - u * 2, { ink: true }).box(x - 4.4, 88, 8.8, 3, PALE, (_, __, u) => 6 - u * 2, { ink: true }); }
  // What fell.
  for (let i = 0; i < 20; i++) { const [x, s] = [186 + chance(i, 1, 7) * 78, 2 + chance(i, 2, 7) * 3.4]; const y = 104 - chance(i, 3, 7) * 3; p.fill([x - s, y, x - s * 0.9, y - s, x - s * 0.2, y - s * 1.5, x + s * 0.8, y - s * 1.1, x + s, y], PALE, (_, __, u, v) => 5.4 - u * 2 - v * 1.4 + (chance(i, 4, 7) - 0.5), { ink: true, edge: 1, grain: rough(0.8, 2, i) }); }
  bushes(p, 176, 34, 101, 5, 3); bushes(p, 246, 48, 102, 5, 6, MOSS, 2.8); bushes(p, -4, 20, 101, 5, 4, MOSS, 2.6);
  ivy(p, [0, 58, 16, 50, 34, 49], 26, 3, MOSS, 3.4, 2); ivy(p, [120, 49, 142, 47], 12, 5, MOSS, 3.6, 2); ivy(p, [160, 49, 176, 54, 182, 70, 184, 92], 16, 6, MOSS, 3.4, 2); ivy(p, [264, 54, 290, 50], 30, 7, MOSS, 3.4, 2);

  // ---- The west front ----
  p.fall(284, 30, 8, 74, 0, -1.6, true);
  p.box(290, 0, 92, 105, STONE, (_, __, u, v) => 4 - u * 0.8 - v * 0.3, { grain: ashlar(16, 50, 11), edge: 1 }).wear(290, 0, 92, 104, -0.9, 30, 4, 0.5);
  // Blind arches in a row, and somebody in each, whom the weather has forgiven.
  p.box(290, 0, 92, 3, STONE, 2).box(290, 23, 92, 3, STONE, (_, __, u, v) => 5.8 - v * 2.4 - u, { ink: true }).fall(290, 26, 92, 5, -1.7, 0);
  for (let i = 0; i < 9; i++) { const a: Arch = { x: 296.5 + i * 9.7, base: 22, half: 3.4, spring: 9, rise: 5 }; p.fill(opening(a), STONE, (_, __, u) => 0.8 + u * 1.2); archway(p, a, 1.5, STONE, { mid: 4.4, steps: 1, seed: i }); p.fill([a.x - 2.4, 22, a.x - 2.2, 13, a.x - 1, 11, a.x + 1, 11, a.x + 2.2, 13, a.x + 2.4, 22], PALE, (q, _, u, v) => 4 - u * 1.8 - v * 0.6 + Math.sin(q * 1.6) * 0.7).ball(a.x, 9.4, 1.3, 1.6, PALE, {}, 4); }
  for (const x of [297, 371]) { pier(p, x, 28, 104, 12, STONE, { mid: 4.2, seed: x }); p.fill([x - 7, 28, x - 4, 20, x, 4, x + 4, 20, x + 7, 28], STONE, (_, r, u) => 5.6 - u * 3 + Math.sin(r * 0.5) * 0.5, { ink: true }); for (let k = 0; k < 4; k++) for (const d of [-1, 1]) p.ball(x + d * (1.8 + k * 1), 11 + k * 4.4, 1.2, 1.1, STONE, { ink: true }, 4.6); }
  // The great door. One leaf has stood open since there were two people to close it.
  p.fill(opening(NAVE, 9), STONE, 1); passage(p, NAVE, { lit: 1.4 });
  p.fill(opening({ ...NAVE, half: 9, x: 323, rise: 20, spring: 70 }), OAK, (x, y, u) => 4.4 - u * 1 + ((x - 628) % 11 === 0 ? -1.8 : (x - 628) % 11 === 1 ? 0.8 : 0) + (cloud(x / 2, y / 30, 5) - 0.5) * 2, { ink: true, holes: (x, y) => around(NAVE, x / S, y / S)[0] > -0.2 });
  for (const y of [63, 78, 93]) { p.box(314, y, 17, 2.2, LEAD, (_, __, u, v) => 6 - v * 3 - u, { ink: true }); for (const x of [317, 322, 327]) p.ball(x, y + 1.1, 1.1, 1.1, LEAD, { ink: true }, 5); } p.oval(328.6, 86, 1.9, 2.2, BRONZE, 5.4, { ink: true }).oval(328.6, 86, 1, 1.2, OAK, 2);
  archway(p, NAVE, 10, STONE, { mid: 4.3, steps: 4, seed: 3, stones: 6 });
  p.box(308, 102.5, 48, 3, STONE, (_, __, u, v) => 5.6 - v * 2 - u, { ink: true });
  // ---- The side of the nave, and the garden wall with its gate ----
  p.box(380, 0, 54, 30, STONE, (_, __, u, v) => 2.9 - v * 0.6 - u * 0.4, { grain: ashlar(14, 42, 21) }).fall(380, 0, 6, 30, -1.8, 0, true);
  const high: Arch = { x: 407, base: 30, half: 9, spring: 12, rise: 11 };
  leaded(p, opening(high), (i, j) => PANES[(i * 3 + j * 5 + 70) % 7], { size: 6, mid: 3.6, seed: 4 }); archway(p, high, 4, STONE, { mid: 3.6, steps: 2, seed: 2, stones: 5 }); p.box(406.3, 6, 1.5, 24, STONE, 3.6, { ink: true });
  p.box(378, 30, 62, 75, STONE, (_, __, _u, v) => 3.4 - v * 0.3, { grain: ashlar(16, 44, 13) }).wear(378, 30, 62, 75, -0.9, 22, 9, 0.5).box(376, 27.5, 66, 4, STONE, (_, __, u, v) => 5.8 - v * 2.4 - u * 0.6, { ink: true }).fall(378, 31.5, 62, 4, -1.5, 0);
  p.fill(opening(GATE), ['#08101e', '#0e1e2c', '#163436', '#24543e', '#3e7c48', '#6eaa54', '#b0d870', '#f0fcb8'], (x, y, _u, v) => 1.4 + v * 2.4 - Math.hypot(x / S - 411, (y / S - 86) * 0.8) * 0.06 + (cloud(x / 4, y / 3, 3) - 0.5) * 3, { glows: true });
  p.ball(411, 84, 3.4, 3.8, ['#4c7c3c', '#84b04c', '#c0dc70', '#f0fcb0', '#ffffff'], { glows: true }, 5).box(409.5, 88, 3, 14, INK, 2, { glows: true });
  archway(p, GATE, 5.5, STONE, { mid: 4.2, steps: 2, seed: 7, stones: 5 });
  for (const x of [397, 401.4, 405.8, 410.2, 414.6, 419]) p.line([x, 104, x, around(GATE, x, 60)[0] < 0 ? 58 : 65], LEAD, 0, 4).line([x, 104, x, around(GATE, x, 56)[0] < 0 ? 55 : 64], LEAD, 5.4, 2); for (const y of [70, 90, 100]) p.box(394.5, y, 27, 1.5, LEAD, 5.6, { ink: true }); p.line([397, 78, 400, 74, 404, 76, 404, 80, 401, 81], LEAD, 5, 2, { soft: true }).line([419, 78, 416, 74, 412, 76, 412, 80, 415, 81], LEAD, 5, 2, { soft: true });
  ivy(p, [378, 34, 392, 30, 414, 29, 438, 32], 24, 11, MOSS, 3.8, 3); ivy(p, [390, 62, 394, 52, 402, 47, 412, 47, 421, 53, 427, 66], 15, 12, MOSS, 4, 2); ivy(p, [424, 60, 436, 90], 12, 13, MOSS, 3.4, 2);
  // ---- The foot of the tower ----
  p.box(432, 0, 48, 105, STONE, (_, __, u) => 4.4 - Math.abs(u - 0.35) * 1.5, { grain: ashlar(18, 46, 17), edge: 1 }).wear(432, 0, 48, 104, -0.9, 30, 14, 0.45); p.fall(425, 32, 7, 72, 0, -1.5, true); for (const y of [28, 98]) p.box(430, y, 50, 3.5, STONE, (_, __, u, v) => 5.8 - v * 2.6 - u, { ink: true }).fall(432, y + 3.5, 48, 4, -1.4, 0);
  passage(p, STAIR, { steps: true }); archway(p, STAIR, 6, STONE, { mid: 4.4, steps: 2, seed: 9, stones: 6 });
  // A lamp over the stair, in a cage.
  p.box(455.5, 8, 1, 5, LEAD, 5, { ink: true }).fill([450, 15, 456, 11, 462, 15], LEAD, (_, __, u) => 6 - u * 3, { ink: true }).box(451.5, 15, 9, 10, STUFF.lamp, (_, __, u, v) => 6.6 - Math.hypot(u - 0.5, v - 0.6) * 4, { ink: true, glows: true }); for (const x of [453.7, 457.8]) p.box(x, 15, 0.5, 10, LEAD, 2); p.box(450.5, 25, 11, 1.5, LEAD, 5, { ink: true });

  // ---- The ground ----
  flags(p, 480, 104, FLAG, { mid: 3.4, seed: 5, to: 300 });
  for (let i = 0; i < 46; i++) { const [x, y] = [chance(i, 1, 21) * 480, 108 + chance(i, 2, 21) * 24]; grass(p, x - 4, x + 4, y, 2 + (y - 104) * 0.1, i + 2, MOSS, 3); }
  grass(p, 0, 310, 106, 5, 8, MOSS, 3.4); grass(p, 380, 394, 106, 6, 9, MOSS, 3); grass(p, 424, 440, 106, 5, 10, MOSS, 3);
  p.box(0, 130, 480, 6, MOSS, (x, y, _, v) => 3 - v * 1.6 + (cloud(x / 5, y / 2, 4) - 0.5) * 2, { holes: (x, y) => y / S < 131 + cloud(x / 14, 1, 7) * 5 }); grass(p, 0, 480, 135, 5, 12, MOSS, 3);
  milestone(p, 24); sundial(p, 108); bells(p, 176); fountain(p, 244);
  sconce(p, 306, 64, hour ? 0 : 0.55); sconce(p, 359, 64, hour ? 0 : 0.55);
  // The moon, lying where it fell through the arches.
  for (const x of [22, 64, 106, 148]) p.tone([x - 12, 107, x + 14, 107, x + 50 + (x - 64) * 0.3, 128, x + 10 + (x - 64) * 0.3, 128], (_q, _r, _u, v) => 1.3 - v * 0.8, { holes: (q, r) => cloud(q / 5, r / 2, 3) > 0.66 });
  if (!hour) {
    p.lamp(MOON[0], 20, 90, '#8c98e0', 0.2, 1, 0.6).lamp(456, 20, 54, '#ffa850', 0.8, 1, 1.6).lamp(456, 112, 40, '#ffa850', 0.4, 0.4, 1.2).lamp(411, 88, 34, '#8cd060', 0.5, 1, 1.2).lamp(409, 110, 30, '#8cd060', 0.3, 0.35, 1).lamp(332, 110, 54, '#ff9c48', 0.5, 0.3, 1.4);
    p.wash('#05030f', (x, y) => 0.42 * Math.max(0, (y - 116) / 26) + 0.3 * Math.max(0, (12 - y) / 22) + 0.3 * Math.max(0, 1 - Math.min(x, 480 - x) / 40));
  } else {
    // It comes in under the arches first, and then over everything.
    p.wash(hour === 1 ? '#e88c7c' : '#ffb478', (x, y) => (hour === 1 ? 0.16 : 0.2) * Math.max(0, 1 - Math.max(0, x - 250) / 84) * (y < 80 ? 0.3 : 1)); if (hour === 2) p.lamp(SUN[0], 100, 130, '#ffd888', 0.6, 0.4, 1.6); p.wash('#05030f', (x, y) => Math.max(0, Math.min(1, (x - 250) / 70)) * (0.42 * Math.max(0, (y - 116) / 26) + 0.3 * Math.max(0, (12 - y) / 22)));
  }
}

export const cloister: Art = {
  air: 'cloister', light: OUT,
  lamps: [{ x: 306, y: 56, r: 50, color: '#ffa850', power: 0.55 }, { x: 359, y: 56, r: 50, color: '#ffa850', power: 0.55 }, { x: 456, y: 20, r: 60, color: '#ffa850', power: 0.4 }, { x: 411, y: 86, r: 34, color: '#90d468', power: 0.35 }, { x: 64, y: 40, r: 90, color: '#9ca8f0', power: 0.2 }],
  layers: [{ depth: 1, paint: (p) => yard(p, 0) }],
  objects: { daybreak: (p, state) => yard(p, state > 1 ? 2 : 1) },
  live: (l, t, on) => {
    const day = on.daybreak ?? 0;
    glitter(l, t, 4, 180, 82, 89, 22, day ? SUN[0] : MOON[0], day ? '#fff0b0' : '#fffbe4');
    for (const x of [306, 359]) flicker(l, t, x, 55.5, 0.8);
    l.glow(456, 20, 26, '#ffb860', 0.22 + 0.08 * drift(t * 3, 4)).glow(411, 85, 14, '#c8f080', 0.2 + 0.12 * Math.sin(t * 1.3));
    if (day > 1) l.glow(SUN[0], SUN[1], 70, '#ffe8a0', 0.5 + 0.06 * Math.sin(t)).glow(SUN[0], SUN[1], 26, '#ffffff', 0.5);
    // Once in a while a star comes down, over the sea, and doesn't make any fuss.
    const s = t % 19; if (!day && s < 0.7) l.line(214 + s * 40, 12 + s * 22, 214 + s * 40 - 6, 12 + s * 22 - 3.4, '#fff8e0', 1 - s * 1.3);
    for (const [x, k] of [[165.5, 0], [186.5, 1]]) l.dot(x - 2 + Math.round(Math.sin(t * 0.8 + k * 2) * 2) / 2, 75.5, '#ffe8a0', 0.7);
  },
  over: (l, t, on) => { motes(l, t, 0, 20, 300, 100, 16, on.daybreak ? '#fff0b8' : '#c8d0ff', 0.5); },
};
