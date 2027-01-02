/** The belfry: 320 by 136. The top of everything, with the sea all the way down on three sides. */
import { type Paint, S, STUFF, chance, cloud, rough } from '../../paint.ts';
import { drift } from '../../live.ts';
import { type Art } from '../art.ts';
import { type Arch, BRONZE, FLAG, INK, LEAD, OAK, OUT, PALE, SILVER, STONE, archway, ashlar, flags, glitter, ivy, moonOn, motes, passage, pier, silverSea, vesperSky } from './stone.ts';
import { waiting } from './things.ts';

const STAIR: Arch = { x: 21, base: 104, half: 13, spring: 66, rise: 19 };
const MOON = [203, 32] as const;
const beam = (p: Paint, pts: number[], tall = 7): void => void p.line(pts, OAK, 0, tall * S + 2).line(pts, OAK, (x, y, _, v) => 4.6 - v * 1.7 + (cloud(x / 26, y / 1.6, 4) > 0.62 ? -0.9 : cloud(x / 26, y / 1.6, 4) < 0.3 ? 0.6 : 0), tall * S);

/** She's called Evensong. She cracked on the last true morning, and has been holding the other half of that note since. */
export function greatBell(p: Paint, x = 160): void {
  for (const d of [-1, 1]) p.box(x + d * 8 - 2, 9, 4, 7, LEAD, (_, __, u) => 6 - u * 3, { ink: true, edge: 1 }); p.box(x - 12, 14, 24, 4, OAK, (_, __, u, v) => 5.8 - v * 2.4 - u, { ink: true, edge: 1 });
  const side = (d: number) => [x + d * 4, 18, x + d * 9, 20.5, x + d * 10.6, 26, x + d * 12, 36, x + d * 15, 44, x + d * 20, 50, x + d * 20.6, 53.5];
  const l = side(-1); const r = side(1); const pts = [...l]; for (let i = r.length - 2; i >= 0; i -= 2) pts.push(r[i], r[i + 1]);
  p.ball(x + 1, 56, 4, 4, LEAD, { ink: true }, 4).fill(pts, BRONZE, (a, b, u, v) => {
    const y = b / S; const band = [27, 29, 43, 45].some((k) => Math.abs(y - k) < 0.5) ? -1.4 : [26, 28, 42, 44].some((k) => Math.abs(y - k) < 0.5) ? 1.1 : 0;
    const letters = y > 30 && y < 34 && (chance(a >> 2, 3, 5) > 0.35 && (a & 3) !== 0) ? 1 : 0;
    return 6.2 - Math.abs(u - 0.3) * 6 + band + letters + (v > 0.94 ? 1 : 0) + (cloud(a / 5, b / 7, 5) > 0.66 ? -1 : 0);
  }, { ink: true, edge: 1 });
  p.fill([x - 18, 53.4, x + 18, 53.4, x + 15, 55, x - 15, 55], BRONZE, 1.4, { ink: true });
  // The crack.
  const crack = [x + 7, 54, x + 5, 48, x + 8, 44, x + 5.6, 39, x + 7.4, 34, x + 6, 30]; p.line(crack, INK, 0, 3).line(crack.map((v, i) => (i % 2 ? v : v + 1)), BRONZE, 7, 1);
}
/** What they keep the small relics in, up where nobody climbs without a reason. */
function chest(p: Paint, open: boolean): void {
  const x = 140;
  if (!open) p.shadow(x + 2, 102, 24, 3, 2.6);
  if (open) {
    p.fill([x - 20, 82, x - 21, 69, x - 18, 64, x - 12, 62, x + 12, 62, x + 18, 64, x + 21, 69, x + 20, 82], OAK, (_, __, u, v) => 4.4 - u * 1.4 - v * 1.6, { ink: true, edge: 1.2, grain: plank }).fill([x - 17, 82, x - 17.6, 70, x - 14, 66, x + 14, 66, x + 17.6, 70, x + 17, 82], STUFF.purple, (a, b, _, v) => 1.8 + v * 1.4 + (cloud(a / 4, b / 3, 3) - 0.5) * 1.4, { ink: true });
    p.box(x - 19.5, 80, 39, 6, INK, 0.6, { ink: true }).fill([x - 17, 86, x - 15, 82, x + 15, 82, x + 17, 86], STUFF.purple, (a, b) => 3 + (cloud(a / 5, b / 2, 4) - 0.5) * 2.4);
  }
  front(p, open);
}
const plank = (a: number, b: number) => (cloud(a / 24, b / 1.5, 6) > 0.62 ? -0.9 : 0) + (b % 13 === 0 ? -1.3 : 0);
function front(p: Paint, open: boolean): void {
  const x = 140;
  p.box(x - 20, 85, 40, 16, OAK, (_, __, u, v) => 5 - u * 1.5 - v * 1, { ink: true, edge: 1.3, grain: plank }).box(x - 21, 99, 42, 3, OAK, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1 });
  if (!open) p.fill([x - 20.6, 85, x - 20.6, 79, x - 17, 74.6, x - 11, 72.6, x + 11, 72.6, x + 17, 74.6, x + 20.6, 79, x + 20.6, 85], OAK, (_, __, u, v) => 6 - u * 1.4 - v * 2, { ink: true, edge: 1.2, grain: plank });
  for (const d of [-14, 14]) p.box(x + d - 1.6, open ? 85 : 73, 3.2, open ? 16 : 28, LEAD, (_, __, u) => 6 - u * 2.6, { ink: true }).dot(x + d - 0.25, 90, SILVER, 7).dot(x + d - 0.25, 97, SILVER, 7);
  p.box(x - 21, 84, 42, 2, LEAD, (_, __, u) => 6 - u * 2.4, { ink: true }).fill([x - 3.4, 83, x + 3.4, 83, x + 3.4, 89, x, 92, x - 3.4, 89], STUFF.gold, (_, __, u, v) => 5.8 - u * 2 - v, { ink: true, edge: 1 }).oval(x, 86.6, 1, 1, INK, 0).box(x - 0.25, 87, 0.5, 2, INK, 0);
}
/** A harp as tall as a door. Nobody plays it. It gets played. */
function harp(p: Paint): void {
  p.shadow(234, 105, 17, 3, 2.6);
  const neck = [219, 44, 222, 41, 228, 46, 236, 47, 243, 42, 247, 43.5];
  for (let i = 0; i < 10; i++) { const u = i / 9; p.line([222 + u * 21, 46 - Math.sin(u * 4) * 1.4, 224.4 + u * 16, 99 - u * 20], SILVER, 6 - (i % 3), 1, { glows: true }); }
  p.line([246, 45, 244, 60, 240.6, 80, 232, 101], OAK, 0, 10, { soft: true }).line([246, 45, 244, 60, 240.6, 80, 232, 101], OAK, (_, __, ___, v) => 5 - v * 1.4, 8, { soft: true }).line([245, 46, 243, 60, 239.6, 80, 231, 100], OAK, 6.6, 1, { soft: true });
  p.line(neck, OAK, 0, 9, { soft: true }).line(neck, OAK, (_, __, ___, v) => 5.2 - v * 1.6, 7, { soft: true }); p.box(218, 45, 4.4, 56, OAK, (_, r, u) => 6.4 - u * 3.4 + Math.sin(r * 0.5) * 0.5, { ink: true });
  for (let i = 0; i < 10; i++) p.dot(222 + i * 2.35, 45 - Math.sin((i / 9) * 4) * 1, STUFF.gold, 7); p.ball(219.6, 42, 3.6, 3.6, OAK, { ink: true }, 4.8).oval(219.6, 42, 1.5, 1.5, STUFF.gold, 5.4); p.line([247, 43, 250, 40, 249, 36, 246, 37], OAK, 5, 4, { soft: true });
  p.fill([216, 105, 217, 99, 224, 97.6, 236, 98, 240, 102, 241, 105], OAK, (a, b, u, v) => 5.6 - u * 2 - v + (cloud(a / 12, b / 1.5, 4) > 0.62 ? -0.8 : 0), { ink: true, edge: 1.2 });
}
function bench(p: Paint): void {
  p.shadow(86, 106, 32, 3, 2.6); for (const x of [64, 100]) p.fill([x, 105, x + 1, 95, x + 8, 95, x + 9, 105], PALE, (_, __, u, v) => 4.4 - u * 2 - v, { ink: true, edge: 1 });
  p.fill([56, 92, 60, 88, 112, 88, 116, 92], FLAG, (a, b) => 5.6 + (cloud(a / 16, b / 2, 5) - 0.5) * 2, { ink: true }).box(56, 92, 60, 3.6, FLAG, (_, __, u, v) => 4.6 - u - v * 1.4, { ink: true, edge: 1, grain: rough(0.7, 3) }).line([92, 88, 90, 90, 94, 92, 92, 95], INK, 2, 1);
}
/** Slender things to lean on, between the weather and the drop. */
function balustrade(p: Paint): void {
  for (let x = 46; x < 300; x += 9) p.fill([x - 1.6, 102, x - 2.2, 98, x - 3, 94.4, x - 2, 90.6, x - 1.2, 87, x + 1.2, 87, x + 2, 90.6, x + 3, 94.4, x + 2.2, 98, x + 1.6, 102], PALE, (_, __, u, v) => 6 - u * 3.6 - v * 0.6, { ink: true });
  for (const x of [118, 178, 214, 258]) p.box(x - 3.5, 82, 7, 22, PALE, (_, __, u) => 5.8 - u * 2.6, { ink: true, edge: 1, grain: rough(0.7, 3, x) });
  p.box(40, 81.5, 264, 5, PALE, (x, _, __, v) => 6.2 - v * 2.8 + (Math.round(x) % 61 === 0 ? -1.6 : 0), { ink: true, grain: rough(0.6, 4) }).fall(40, 86.5, 264, 3, -1.4, 0).box(40, 101, 264, 4, PALE, (_, __, ___, v) => 5.4 - v * 2.4, { ink: true });
  p.wear(40, 81, 264, 22, -0.9, 12, 5, 0.4);
}

export const belfry: Art = {
  air: 'belfry', light: { ...OUT, tint: '#dcdcf4', shade: '#5c60b0' },
  lamps: [{ x: 50, y: 62, r: 56, color: '#ffb060', power: 0.6 }, { x: 203, y: 50, r: 110, color: '#c0c8ff', power: 0.3 }],
  layers: [
    { depth: 1, paint: (p) => {
      vesperSky(p, 320, 74, { moon: MOON, stars: 1.4, glow: 1, seed: 9 }); moonOn(p, MOON[0], MOON[1], 13);
      silverSea(p, 320, 72, 104, { moon: MOON[0], end: 120 });
      for (const [x, w, h] of [[256, 40, 7], [284, 60, 11], [60, 44, 5]]) p.fill([x - w / 2, 73, x - w * 0.2, 73 - h * 0.7, x, 73 - h, x + w * 0.25, 73 - h * 0.6, x + w / 2, 73], ['#0c0a24', '#1a1440', '#2c235c', '#443878'], (q, r, _, v) => 2.6 - v * 1.6 + (cloud(q / 5, r / 2, 3) - 0.5) * 1.6, { soft: true, glows: true });
      p.air('#dcdcf4', '#5450a4');
      balustrade(p); flags(p, 320, 104, FLAG, { mid: 3.5, seed: 15, shine: 1.2 });
      // The stair down, in what's left of the turret.
      p.fall(44, 10, 8, 94, -1.5, 0, true).box(0, 0, 45, 105, STONE, (_, __, u) => 4 - Math.abs(u - 0.4) * 1.4, { grain: ashlar(17, 48, 5), edge: 1 }).wear(0, 0, 45, 104, -0.9, 28, 4, 0.45); passage(p, STAIR, { steps: true }); archway(p, STAIR, 6, STONE, { mid: 4.3, steps: 2, seed: 4, stones: 6 }); p.box(0, 30, 47, 3.5, STONE, (_, __, u, v) => 5.6 - v * 2.4 - u, { ink: true }).fall(0, 33.5, 45, 4, -1.4, 0);
      pier(p, 306, 12, 105, 16, STONE, { mid: 4, seed: 8 }); ivy(p, [298, 16, 316, 14], 20, 4);
      // The bell frame, older than the tower. They had to build the tower up to it.
      for (const [a, b] of [[[48, 30], [70, 11]], [[296, 30], [272, 11]]]) beam(p, [...a, ...b], 4.5); beam(p, [0, 7, 320, 7], 8); p.fall(0, 11.5, 320, 5, -1, 0); for (const x of [60, 108, 212, 262]) p.box(x - 2, 2, 4, 10, LEAD, (_, __, u) => 5.6 - u * 3, { ink: true }).dot(x - 0.25, 4, SILVER, 7).dot(x - 0.25, 9.5, SILVER, 7);
      p.box(0, 0, 320, 2.5, OAK, 1);
      // Chimes, in order of size, as somebody once asked them to be.
      p.line([82, 11, 82, 19], LEAD, 5, 1).line([106, 11, 106, 19], LEAD, 5, 1).box(78, 18, 32, 2.5, OAK, (_, __, u, v) => 6 - v * 2 - u, { ink: true }); for (let i = 0; i < 6; i++) { const [x, h] = [81 + i * 5.2, 15 + i * 4]; p.line([x, 20, x, 23], LEAD, 5, 1).box(x - 1, 23, 2, h, BRONZE, (_, __, u) => 6.6 - u * 3.6, { ink: true }).box(x - 1, 22.6, 2, 1, BRONZE, 7); }
      greatBell(p);
      for (let k = 0; k < 22; k++) p.dot(177 + Math.sin(k * 0.16) * 1.6, 22 + k * 3.1, OAK, 5 + (k & 1)).dot(177.5 + Math.sin(k * 0.16) * 1.6, 22.5 + k * 3.1, OAK, 6).dot(177 + Math.sin(k * 0.16 + 0.1) * 1.6, 23.5 + k * 3.1, OAK, 4).dot(177 + Math.sin(k * 0.16 + 0.1) * 1.6, 24.5 + k * 3.1, OAK, 3.4); p.ball(178, 91.4, 1.8, 2.8, STUFF.red, { ink: true }, 4);
      bench(p); chest(p, false); harp(p);
      // A lamp by the door.
      p.line([45, 56, 51, 56, 51, 59], LEAD, 5, 2).fill([46.5, 61, 51, 58, 55.5, 61], LEAD, 5, { ink: true }).box(48, 61, 6, 8, STUFF.lamp, (_, __, u, v) => 7 - Math.hypot(u - 0.5, v - 0.6) * 4, { ink: true, glows: true }).box(47, 69, 8, 1.5, LEAD, 5, { ink: true });
      p.lamp(51, 65, 54, '#ffa850', 0.85, 1, 1.7).lamp(56, 110, 54, '#ffa850', 0.5, 0.35, 1.4).lamp(203, 112, 76, '#a8b4ff', 0.45, 0.32, 1.4);
      p.wash('#05030f', (x, y) => 0.45 * Math.max(0, (y - 118) / 26) + 0.3 * Math.max(0, 1 - Math.min(x, 320 - x) / 36));
    } },
  ],
  objects: { chest: (p) => chest(p, true), ...waiting(140, 78.5, (p) => void p.lamp(140, 78, 18, '#ffe8c0', 0.35), (p) => front(p, true)) },
  live: (l, t) => {
    glitter(l, t, 48, 250, 75, 82, 20, MOON[0]); l.glow(51, 65, 20, '#ffb860', 0.26 + 0.08 * drift(t * 3, 3));
    // The wind goes over the strings from one side to the other, and back.
    const k = (Math.sin(t * 0.8) * 0.5 + 0.5) * 9;
    for (let i = 0; i < 10; i++) { const u = i / 9; const a = Math.exp(-((i - k) ** 2) * 0.7); if (a > 0.08) for (let v = 0; v < 1; v += 0.03) l.dot(222 + u * 21 + v * (2.4 - u * 5) + Math.sin(t * 30 + v * 6.28) * a * 0.5 * Math.sin(v * 3.14), 46 + v * (53 - u * 20), '#ffffff', a * 0.8); }
    for (let i = 0; i < 6; i++) { const a = Math.sin(t * 0.9 + i * 0.7); if (a > 0.86) l.dot(81 + i * 5.2, 23 + 12 + i * 3.4, '#fff8d0', (a - 0.86) * 7, 2); }
    // Gulls, or something white, a long way out.
    for (let i = 0; i < 3; i++) { const x = ((t * 5 + i * 31) % 380) - 30; const y = 54 + i * 4 + Math.sin(t * 0.6 + i) * 2; const w = Math.sin(t * 5 + i * 2) > 0 ? 0.5 : -0.5; l.dot(x - 1, y - w, '#e8e0f4', 0.8).dot(x, y, '#e8e0f4', 0.8).dot(x + 1, y - w, '#e8e0f4', 0.8); }
  },
  over: (l, t) => motes(l, t, 40, 20, 260, 100, 14, '#dce0ff', 0.5),
};
