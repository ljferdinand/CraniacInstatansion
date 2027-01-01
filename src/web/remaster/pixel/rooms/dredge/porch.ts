/** Outside: 480 by 136. The house, and a last chance to go home. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import { type Art, grass, haze, hills, sky } from '../art.ts';
import { BONE, BRASS, IRON, MAHOGANY, SIDING, STONE, WALNUT, WINE, door } from './house.ts';

export const LAWN = ['#060a1c', '#0a1226', '#0f1e30', '#163038', '#21463e', '#336046', '#548450', '#8cb066'];
export const TIMBER = ['#0b0818', '#150f24', '#211830', '#30243c', '#443448', '#5e4a56', '#806a6a', '#aa968a'];
export const TRIM = ['#241c48', '#3a3060', '#584c7c', '#7c7098', '#a298b2', '#c6bec8', '#e4dfdc', '#ffffff'];

/** Grass nobody cuts, and lumps in it that nobody mentions. */
export function lawn(p: Paint, w: number, ground: number, seed = 3): void {
  p.box(0, ground, w, 136 - ground, LAWN, (x, y, _, v) => 2.7 + Math.sin(v * 3) * 0.7 + (haze(x / (26 + v * 50), y / (5 + v * 9), seed) - 0.5) * 3.6);
  const n = Math.round(w * 3.4);
  for (let i = 0; i < n; i++) {
    const v = (i / n) ** 0.9;
    const [x, y] = [Math.floor(chance(i, 1, seed) * w * S), Math.floor((ground + 1 + v * (136 - ground)) * S)];
    const tall = 2 + Math.round(v * 4 * chance(i, 2, seed));
    const t = 3.4 + chance(i, 3, seed) * 1.6;
    for (let k = 0; k < tall; k++) p.px(x + (k === tall - 1 && i % 3 === 0 ? 1 : 0), y - k, LAWN, t - 1 + (k / tall) * 2);
  }
}
/** Flat stones, from one place to another: each step is `wide` across where it starts and `to` where it ends. */
export function stones(p: Paint, x1: number, y1: number, x2: number, y2: number, wide: number, to: number, seed = 4): void {
  const rows = Math.round((y2 - y1) / 4.2);
  for (let r = 0; r < rows; r++) {
    const v = r / rows;
    const [y, h, half] = [y1 + (y2 - y1) * v ** 1.15, 2.6 + v * 2.6, (wide + (to - wide) * v) / 2];
    const cx = x1 + (x2 - x1) * v;
    for (let x = cx - half + chance(r, 1, seed) * 4, k = 0; x < cx + half - 3; k++) {
      const w = Math.min(cx + half - x, 7 + chance(r, k, seed) * 8 + v * 5);
      p.fill([x + 1, y, x + w - 1.6, y + (chance(r, k, 7) - 0.5), x + w - 0.6, y + h * 0.5, x + w - 1.8, y + h, x + 1.4, y + h - 0.2, x + 0.2, y + h * 0.5], STONE, (a, b, _, q) => 4.6 + (chance(r, k, seed + 1) - 0.5) * 1.2 - q * 1 + (cloud(a / 5, b / 3, seed) - 0.5) * 1.6, { ink: true, edge: 0.9 });
      x += w + 0.8;
    }
  }
}
/** Painted boards, from the top of the picture down. The paint is going. */
export function siding(p: Paint, x: number, w: number, base: number, seed = 5, stuff: Stuff = SIDING): void {
  p.box(x, 0, w, base, stuff, (_, __, u, v) => 3.9 - v * 0.9 - u * 0.2, { ink: true, grain: (a, b) => {
    const row = Math.floor(b / 9);
    const f = ((b % 9) + 9) % 9;
    const at = a + chance(row, 1, seed) * 90;
    const peel = cloud(a / 7, b / 3, seed + 3);
    return (f === 0 ? -2.1 : f === 1 ? 1 : f > 6 ? -0.5 : 0) + (Math.floor(at) % 118 === 0 ? -1.6 : 0) + (peel > 0.76 && f > 1 ? 1.1 : 0) + (cloud(a / 30, b / 1.5, seed) > 0.66 ? -0.7 : 0);
  } });
  for (let i = 0; i < w / 14; i++) { const a = x + chance(i, 1, seed + 8) * w; p.fall(a, chance(i, 2, seed + 8) * 50, 1 + chance(i, 3, seed + 8) * 3, 20 + chance(i, 4, seed + 8) * 40, -1, 0); }
}
/** A tall window in a white frame. `lit` or not. */
function window(p: Paint, x: number, y: number, w: number, h: number, lit: boolean): void {
  p.fall(x + w + 2, y, 3, h + 6, -1.2, 0, true).box(x - 3, y - 3, w + 6, h + 6, TRIM, (_, __, u) => 5.2 - u, { ink: true, edge: 1.3 }).fill([x - 5, y - 3, x - 3, y - 7, x + w + 3, y - 7, x + w + 5, y - 3], TRIM, (_, __, ___, v) => 6 - v * 2, { ink: true, edge: 1 }).box(x - 5, y + h + 2, w + 10, 3.5, TRIM, (_, __, ___, v) => 6 - v * 3, { ink: true, edge: 1 }).fall(x - 4, y + h + 5.5, w + 8, 4, -1.8, 0);
  if (lit) p.box(x, y, w, h, STUFF.lamp, (a, _b, u, v) => 5.6 - Math.hypot((u - 0.5) * 1.1, v - 0.35) * 2.6 + (Math.floor(a / 9) & 1 ? 0.25 : 0), { glows: true });
  else p.box(x, y, w, h, STUFF.night, (a, b, _, v) => 1.4 + v + ((a + b * 2) % 40 < 7 ? 1.6 : 0), { edge: -0.8 });
}

const MID = ['#0d0e2c', '#12143a', '#181a48', '#202256', '#2a2c64', '#383a74', '#4c4e86', '#6c6ca0'];
const FAR = ['#151440', '#1c1a4c', '#242058', '#2e2766', '#3a3074', '#4c3c86', '#65509a', '#8a6cac'];

export const porch: Art = {
  air: 'outdoors',
  light: { tint: '#d6d2f2', shade: '#8680c8', rim: '#c8d4ff', from: -1, ground: 0.55 },
  lamps: [{ x: 360, y: 76, r: 110, color: '#ffb050', power: 0.5 }, { x: 222, y: 52, r: 80, color: '#ffb050', power: 0.45 }],
  layers: [
    { depth: 0.14, paint: (p, w) => { sky(p, w, 112, { stars: 1.3, moon: [48, 23, 12.5], clouds: 1 }); hills(p, w, 106, FAR, 24, 5, 16); } },
    { depth: 0.45, paint: (p, w) => hills(p, w, 108, MID, 22, 13, 3) },
    { depth: 1, paint: (p, w) => {
      p.air('#b6b4e2', '#7a74c0');
      // A wood behind the fence, and the fence.
      for (let x = 430; x < 484; x += 2.5) p.line([x, 104, x + Math.sin(x) * 2, 66 + chance(x | 0, 1, 5) * 16], TIMBER, 1.6, 2); for (let i = 0; i < 60; i++) { const [x, y] = [428 + chance(i, 1, 6) * 54, 76 + chance(i, 2, 6) * 26]; p.ball(x, y, 4 + chance(i, 3, 6) * 3, 3, LAWN, { grain: (a, b) => (chance(a >> 1, b >> 1, i) - 0.5) * 2.4 }, 2.3); }
      for (let x = 122; x > -6; x -= 7) p.fill([x, 102, x, 84 + Math.sin(x * 1.3), x + 1.5, 81.5 + Math.sin(x * 1.3), x + 3, 84 + Math.sin(x * 1.3), x + 3, 102], TIMBER, (_, __, u) => 4.4 - u * 1.6, { ink: true }); for (const y of [88, 96]) p.box(-4, y, 130, 1.5, TIMBER, 3.6, { ink: true });
      lawn(p, w, 99, 3);
      grass(p, 0, 124, 103, 7, 5, LAWN, 3.2); grass(p, 424, 480, 103, 8, 6, LAWN, 3);
      // One tree that gave up. It's pointing at the way home.
      p.shadow(98, 103, 20, 3, 2);
      const limb = (pts: number[], wide: number) => p.line(pts, TIMBER, 0.4, wide + 2, { soft: true }).line(pts, TIMBER, (x, y) => 3.2 + (cloud(x / 2, y / 9, 8) - 0.5) * 2.4, wide, { soft: true }).line(pts.map((v, i) => (i % 2 ? v : v - wide / 6)), TIMBER, 5, Math.max(1, wide >> 2), { soft: true });
      limb([101, 78, 90, 66, 78, 61, 66, 62, 56, 57], 5); limb([78, 61, 72, 54, 64, 50], 3); limb([66, 62, 60, 66, 54, 66], 2); limb([88, 65, 82, 72, 75, 73], 2);
      limb([98, 70, 108, 58, 116, 52, 117, 40, 122, 33], 4); limb([116, 52, 124, 50, 127, 45], 2); limb([97, 58, 92, 46, 95, 36, 90, 26], 5); limb([93, 44, 102, 36, 104, 28], 3); limb([91, 30, 84, 26, 82, 20], 2);
      p.fill([93, 104, 96, 92, 95, 74, 94, 56, 99, 54, 102, 74, 103, 92, 109, 104, 103, 102, 99, 104, 96, 102.6], TIMBER, (x, y, u) => 4.6 - u * 2.6 + (cloud(x / 2.2, y / 12, 9) - 0.5) * 2.6, { ink: true, soft: true });
      // A knot, with its mouth open.
      p.oval(98, 80, 2.4, 4, TIMBER, 5, { ink: true }).oval(98.3, 80.4, 1.5, 3, TIMBER, 0);
      // The house.
      siding(p, 126, 298, 99, 5);
      p.fall(126, 90, 298, 9, 0, -1.6).box(124, 0, 5, 100, TRIM, (_, __, u) => 5 - u * 1.8, { ink: true }).box(421, 0, 5, 100, TRIM, (_, __, u) => 4.4 - u * 1.8, { ink: true });
      // What it stands on.
      p.box(124, 95, 302, 9, STONE, (_, __, ___, v) => 3.6 - v * 1.4, { ink: true, edge: 1, grain: (x, y) => { const r = Math.floor((y - 190) / 9); const c = (x + r * 13) % 27; return (c < 1 || (y - 190) % 9 === 0 ? -1.8 : 0) + (chance(Math.floor((x + r * 13) / 27), r, 4) - 0.5) * 1.4; } });
      // A room upstairs, with the blind down.
      for (const x of [170, 270]) { p.box(x - 2, -2, 26, 11, TRIM, 4.6, { ink: true }).box(x, -2, 22, 9, STUFF.night, 2); }
      window(p, 330, 38, 60, 37, true);
      // Lace, and a lamp on a long wire.
      for (const s of [0, 1]) p.fill(s ? [390, 38, 380, 38, 384, 50, 380, 60, 383, 75, 390, 75] : [330, 38, 340, 38, 336, 50, 340, 60, 337, 75, 330, 75], STUFF.lamp, (x, y) => 4.2 + ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? 1.6 : 0), { glows: true });
      p.line([352, 38, 352, 44], STUFF.lamp, 0, 1, { glows: true }).fill([345, 49, 348, 44, 356, 44, 359, 49], STUFF.lamp, 1.4, { glows: true }).box(347, 49, 10, 1, STUFF.lamp, 7, { glows: true });
      p.box(359.25, 38, 1.5, 37, TRIM, 3.4).box(330, 55.5, 60, 1.5, TRIM, 3.4);
      window(p, 402, 38, 12, 31, false); p.box(402, 53, 12, 1.5, TRIM, 3); p.box(407.25, 38, 1.5, 31, TRIM, 3);
      // The porch: a deck, steps, posts, and a roof with more woodwork than sense.
      p.fall(156, 27, 148, 9, -2.2, 0).shadow(230, 106, 92, 4, 2.4);
      p.box(144, 99, 172, 3.5, TIMBER, (x, _, u, v) => 5.6 - v * 2 + (x % 23 === 0 ? -1.6 : 0) - Math.abs(u - 0.45) * 0.8, { ink: true, edge: 1.2 }).box(147, 102.5, 166, 4, TIMBER, 1.6, { ink: true }); for (let x = 150; x < 312; x += 5) if (x < 194 || x > 246) p.box(x, 103, 3, 3.5, TIMBER, 3, {});
      for (const [y, d] of [[102.5, 0], [106, 3]]) p.box(196 - d, y, 52 + d * 2, 3.5, TIMBER, (_, __, ___, v) => 5.6 - v * 2.6, { ink: true, edge: 1 });
      door(p, 202, { base: 99, wood: WINE, frame: TRIM, glass: 'lit', mid: 3.8, seed: 77 });
      p.ball(222, 64, 3, 3.2, BRASS, { ink: true }, 4).oval(222, 67, 2.4, 3, BRASS, 4, { ink: true, holes: (x, y) => Math.hypot(x / S - 222, (y / S - 67) / 1.2) < 1.3 });
      for (const x of [151, 297]) {
        p.box(x + 1, 27, 7, 73, TRIM, (_, __, u) => 5.8 - u * 3.2, { ink: true }); for (const [y, h] of [[27, 4], [38, 2], [76, 2], [93, 7]]) p.box(x - 0.5, y, 10, h, TRIM, (_, __, u) => 6 - u * 2.8, { ink: true, edge: 1 }); p.box(x + 3, 42, 3, 32, TRIM, 3, { edge: -1 });
        for (const s of [-1, 1]) { const c = x + 4.5; if (c + s * 14 > 148 && c + s * 14 < 310) p.fill([c + s * 4, 28, c + s * 17, 28, c + s * 15, 31, c + s * 11, 32, c + s * 9, 36, c + s * 6, 37, c + s * 4, 42], TRIM, 4.4, { ink: true, edge: 1, soft: false }).oval(c + s * 8, 32, 1.6, 1.6, SIDING, 1.6); }
      }
      for (let x = 176; x < 284; x += 6) p.box(x, 28, 1.5, 5, TRIM, 4.4, { ink: true }).ball(x + 0.75, 34, 1.2, 1.2, TRIM, {}, 4); p.box(172, 27, 114, 1.5, TRIM, 5, { ink: true });
      // A rail, left and right of the steps.
      for (const [a, b] of [[161, 194], [250, 296]]) { p.box(a, 82, b - a, 2, TRIM, 5.4, { ink: true, edge: 1 }).box(a, 96, b - a, 1.5, TRIM, 4, { ink: true }); for (let x = a + 2; x < b; x += 5) p.box(x, 84, 2, 12, TRIM, (_, __, u) => 5.4 - u * 2, { ink: true }); }
      p.fill([146, 27, 156, 11, 306, 11, 316, 27], WINE, (_, __, u, v) => 5 - u * 1 - v * 0.8, { ink: true, edge: 1.3, grain: (x, y) => { const r = Math.floor(y / 6); return (y % 6 === 0 ? -1.4 : y % 6 === 1 ? 0.6 : 0) + ((x + (r & 1) * 5) % 10 === 0 ? -1.1 : 0) + (chance(Math.floor((x + (r & 1) * 5) / 10), r, 6) - 0.5) * 1.3; } }).box(144, 25, 174, 3, TRIM, (_, __, ___, v) => 6 - v * 2.6, { ink: true, edge: 1 });
      // Its lamp. It's for you.
      p.line([222, 28, 222, 31], IRON, 4, 2).fill([219, 31, 225, 31, 226, 36, 218, 36], STUFF.lamp, 6, { glows: true, ink: true });
      // The mat says what the house thinks.
      p.fill([196, 103, 200, 98.6, 244, 98.6, 248, 103], WALNUT, (x, y) => 4.6 + (chance(x, y >> 1, 4) - 0.5) * 2, { ink: true }).text('NO', 222, 100.75, STUFF.night, 0.6, { font: 'tiny' });
      // A doorbell, and something to do in case of guests.
      p.tone([259, 71, 272, 71, 272, 57, 271, 57, 271, 69, 259, 69], -1).box(258, 56, 12, 14, BRASS, (_, __, u, v) => 5 - u * 1.4 - v * 0.8, { ink: true, edge: 1.4 }).oval(264, 62, 2.9, 2.9, BONE, (_, __, u, v) => 6.8 - (u + v) * 1.6, { ink: true }).text('PRESS', 264.25, 67.75, MAHOGANY, 0.8, { font: 'tiny' });
      p.box(136.5, 41, 13, 21, STUFF.red, (_, __, u, v) => 4.8 - u * 1.4 - v * 0.6, { ink: true, edge: 1.5 }).oval(143, 46.5, 4, 4, STUFF.chrome, (_, __, u, v) => 6.6 - (u + v) * 2, { ink: true }).oval(143, 46.5, 1, 1, STUFF.red, 2).box(138.5, 53, 9, 7, STUFF.paper, 5, { ink: true }); for (let k = 0; k < 4; k++) p.box(139.5, 54 + k * 1.5, 5 + (k % 2) * 2, 0.5, STUFF.night, 2);
      // Mail, for anybody who can still be reached by it.
      p.shadow(51, 106, 9, 2, 2); p.box(48, 77, 5, 29, TIMBER, (x, y, u) => 5.4 - u * 2.6 + (cloud(x / 2, y / 12, 4) > 0.64 ? -0.9 : 0), { ink: true });
      p.fill([38, 77, 38, 67, 40.5, 63, 44, 61.6, 62, 61.6, 65, 63, 67, 67, 67, 77], STUFF.steel, (x, _, u, v) => 5.8 - v * 2.6 - u * 0.5 + (cloud(x / 6, v * 9, 5) > 0.66 ? -0.9 : 0), { ink: true, edge: 1.2 }).fill([62, 77, 62, 66, 64, 62.6, 66, 64.6, 67, 67, 67, 77], STUFF.steel, 2.6, { edge: 0.8 }).text('DREDGE', 50.5, 69, STUFF.night, 0.8, { font: 'tiny' }).box(41, 73, 18, 0.5, STUFF.night, 2);
      p.box(42, 55, 1.5, 9, STUFF.red, 4, { ink: true }).box(42, 55, 6, 4, STUFF.red, 5, { ink: true, edge: 1 });
      // The way round to the yard.
      for (const x of [440, 466]) p.box(x, 68, 4, 37, TIMBER, (_, __, u) => 5.4 - u * 2.6, { ink: true }).ball(x + 2, 66, 2.6, 2.6, TIMBER, { ink: true }, 4.4);
      for (let k = 0; k < 4; k++) p.fill([445 + k * 5.3, 102, 445 + k * 5.3, 77 - Math.sin(((k + 0.5) / 4) * Math.PI) * 4, 447 + k * 5.3, 74 - Math.sin(((k + 0.5) / 4) * Math.PI) * 4, 449 + k * 5.3, 77 - Math.sin(((k + 0.5) / 4) * Math.PI) * 4, 449 + k * 5.3, 102], TIMBER, (_, __, u) => 4.8 - u * 1.4, { ink: true }); for (const y of [80, 95]) p.box(444, y, 22, 2, TIMBER, 5, { ink: true, edge: 1 }); p.box(461, 86, 4, 2.5, IRON, 5, { ink: true });
      stones(p, 454, 105, 402, 137, 20, 40, 8); stones(p, 222, 110, 168, 137, 46, 84, 4);
      // The way home. The rest of it fell off.
      p.shadow(14, 106, 8, 2, 2); p.box(13, 84, 3, 22, TIMBER, (_, __, u) => 5.4 - u * 2.6, { ink: true }).fill([2, 77, 18, 76, 17, 79, 20, 81, 17.6, 84, 19, 87, 2, 88, -1, 82.4], STUFF.cream, (x, y) => 4.4 + (cloud(x / 22, y / 1.5, 31) > 0.66 ? -1.1 : 0), { edge: 1.3, ink: true }).text('HO', 9.5, 82.25, STUFF.brick, 0.6); p.fill([24, 108, 37, 106.4, 38, 111, 25, 112.6], STUFF.cream, 3.4, { ink: true, edge: 1 }).text('ME', 31.25, 109.5, STUFF.brick, 0.8);
      p.lamp(360, 58, 84, '#ffb04c', 0.75, 1, 1.7).lamp(360, 112, 76, '#ffa848', 0.7, 0.3, 1.9).lamp(222, 42, 62, '#ffb85c', 0.8, 1, 1.7).lamp(222, 110, 64, '#ffac50', 0.6, 0.28, 1.7).lamp(48, 20, 90, '#b8c0ff', 0.3, 1, 0.8).lamp(70, 112, 110, '#a8b4ff', 0.28, 0.3, 1.1);
    } },
  ],
  objects: {
    mailbox: (p) => {
      p.fill([40, 76, 40, 68, 42, 64.6, 45, 63.4, 59, 63.4, 62, 64.6, 64, 68, 64, 76], STUFF.night, (_, __, ___, v) => 1.4 - v, { ink: true }).fill([40, 76.5, 64, 76.5, 67, 83, 43, 83], STUFF.steel, (_, __, u, v) => 5.8 - v * 2 - u, { ink: true, edge: 1.2 }).line([44, 76, 47, 72, 50, 76], BONE, 3);
    },
  },
  live: (l, t) => {
    // Somebody is setting a table in there. That's a lot of plates.
    const walk = ((t * 0.09) % 2);
    const [x, back] = [341 + (walk < 1 ? walk : 2 - walk) * 36, walk >= 1];
    const lift = Math.sin(t * 2.4) > 0.3 ? 1 : 0;
    l.put(`porch aunt ${lift} ${back}`, 0, 0, 24, 30, (p) => {
      const DIM = ['#5a2224', '#74302c', '#8e4234'];
      const f = (v: number) => (back ? 24 - v : v);
      const shape = (pts: number[]) => p.fill(pts.map((v, i) => (i % 2 ? v : f(v))), DIM, 0, { soft: true, glows: true });
      p.oval(f(11), 7.5, 3.4, 4, DIM, 0, { glows: true }).oval(f(8.6), 4, 2.2, 2.2, DIM, 0, { glows: true });
      shape([9, 11, 13, 11, 15, 16, 14.4, 30, 5, 30, 7, 16]); shape([12, 13, 17, 16 - lift * 2, 21, 15 - lift * 3, 21, 17 - lift * 3, 16, 19 - lift * 2]);
      p.oval(f(20), 14.6 - lift * 3, 3.6, 1, DIM, 2, { glows: true });
    }, { dx: x - 12, dy: 45 });
    l.box(359.25, 45, 1.5, 30, '#6a5f86').box(345, 55.5, 32, 1.5, '#6a5f86');
    for (let k = 0; k < 8; k++) l.box(333 + k * 7.2, 72.5, 4, 1, '#8e4234').box(334 + k * 7.2, 71.5, 2, 1, '#ffe7ab');
    l.glow(360, 58, 46, '#ffb860', 0.14 + 0.05 * drift(t * 3, 2)).glow(222, 33, 24, '#ffc870', 0.24 + (drift(t * 9, 3) > 0.85 ? -0.14 : 0.04));
    // Something moved the curtain, and there is no curtain.
    const u = (t * 0.07) % 1;
    if (u > 0.55 && u < 0.72) for (const d of [0, 3.5]) l.box(405 + d, 47, 1, Math.sin(t * 1.9) > 0.93 ? 0.5 : 1.5, '#d8e4b0', Math.min(1, (u - 0.55) * 20, (0.72 - u) * 20));
    // Bats.
    for (let i = 0; i < 4; i++) {
      const v = (t * (0.035 + i * 0.006) + i * 0.27) % 1;
      const [bx, by] = [-10 + v * 150, 22 + i * 7 + Math.sin(t * 1.7 + i * 2) * 7];
      const up = Math.sin(t * 15 + i) * 1.6;
      l.line(bx - 3, by - up, bx, by, '#07061a', 1, 2).line(bx, by, bx + 3, by - up, '#07061a', 1, 2);
    }
    for (let i = 0; i < 9; i++) { const q = Math.sin(t * (0.5 + chance(i, 1, 3)) + i * 2.3); if (q > 0) l.dot(20 + chance(i, 2, 3) * 440 + Math.sin(t * 0.3 + i) * 10, 92 + chance(i, 3, 3) * 30 + Math.cos(t * 0.4 + i) * 4, '#d8ff80', q, 2); }
  },
  over: (l, t) => {
    // Mist, along the ground.
    for (let i = 0; i < 7; i++) { const x = ((i * 83 + t * (3 + (i % 3))) % 620) - 70; l.put('porch mist', 0, 0, 120, 14, (p) => p.box(0, 0, 120, 14, ['#8a90d0', '#8a90d0'], 0, { glows: true, holes: (a, b) => (1 - Math.hypot(a / 120 - 1, b / 14 - 1)) * 1.5 + (cloud(a / 16, b / 4, 9) - 0.5) < 0.1 + ((a + b) & 1) * 0.5 }), { dx: x, dy: 116 + (i % 3) * 5, a: 0.1 }); }
  },
};
