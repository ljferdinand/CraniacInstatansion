/** The dining room: 480 by 136. The table is always set. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { BONE, BOTTLE, BRASS, GREENWARE, IRON, MAHOGANY, PLUM, WALNUT, WINE, boardsIn, corners, door, flame, flicker, gilt, rug, sconce, walls } from './house.ts';

const WATER = ['#06101f', '#0a1c34', '#10304a', '#184a60', '#267078', '#44988e', '#7cc4a8', '#d4f4cc'];
const MEAT = ['#2a0c16', '#4a161c', '#702822', '#9a4228', '#c06636', '#de9050', '#f2bc78', '#ffe8b4'];
/** Where the candles stand, and how high they are still. */
const CANDLES: readonly [number, number][] = [[188, 55], [195, 51], [202, 55], [244, 55], [251, 51], [258, 55]];

function armchair(p: Paint): void {
  p.shadow(85, 104, 32, 3.6, 2.8).fall(112, 64, 5, 38, -1.4, 0, true);
  for (const x of [60, 105]) p.box(x, 100, 4, 5, MAHOGANY, (_, __, u) => 5 - u * 2, { ink: true }).ball(x + 2, 104, 2.2, 1.6, BRASS, { ink: true }, 4);
  const velvet = (x: number, y: number) => (cloud(x / 4, y / 7, 6) - 0.5) * 1.2;
  p.fill([62, 96, 60, 70, 62, 61, 69, 57, 78, 59, 85, 55, 92, 59, 101, 57, 108, 61, 110, 70, 108, 96], PLUM, (x, y, u, v) => {
    // Buttoned, deep.
    const [a, b] = [(x - 170) / 17, (y - 126) / 15];
    const d = Math.hypot(a - Math.round(a), (b - Math.round(b)));
    return 4.4 - u * 1.6 - v * 1 + (v < 0.7 ? d * 2 - 1 : 0);
  }, { soft: true, ink: true, edge: 1.5, grain: velvet });
  for (const [x, y] of [[76.5, 63], [85, 63], [93.5, 63], [80.8, 70.5], [89.2, 70.5], [72.5, 70.5], [97.5, 70.5]]) p.oval(x, y, 0.9, 0.9, BRASS, 5, { ink: true });
  p.line([61, 69, 62.5, 62, 69, 57.8, 78, 59.8, 85, 55.8, 92, 59.8, 101, 57.8, 107.5, 62, 109, 69], MAHOGANY, 5, 2, { soft: true });
  p.fill([66, 91, 67, 82, 72, 80.5, 98, 80.5, 103, 82, 104, 91], PLUM, (_, __, u, v) => 5.6 - v * 2.4 - u * 1, { soft: true, ink: true, edge: 1.3, grain: velvet }).box(64, 90.5, 42, 10, PLUM, (_, __, u, v) => 3.4 - u - v, { ink: true, edge: 1, grain: velvet });
  // The dip. It's about your size.
  p.shadow(85, 84, 13, 2.6, 1.4);
  // A good, firm grip.
  for (const s of [-1, 1]) {
    const x = s < 0 ? 54 : 104;
    p.fill([x, 101, x - 0.5, 82, x + 1, 76, x + 11, 76, x + 12.5, 82, x + 12, 101], PLUM, (_, __, u, v) => 5 - Math.abs(u - 0.35) * 2.6 - v * 1.2 - (s > 0 ? 0.6 : 0), { soft: true, ink: true, edge: 1.3, grain: velvet });
    p.ball(x + 6, 78.5, 6.4, 3.6, MAHOGANY, { ink: true }, 4);
    for (let k = 0; k < 4; k++) { const fx = x + 1.6 + k * 3; p.fill([fx - 1.2, 78, fx + 1.2, 78, fx + 1.3, 84 + (k === 1 || k === 2 ? 1.6 : 0), fx, 86.4 + (k === 1 || k === 2 ? 1.6 : 0), fx - 1.3, 84 + (k === 1 || k === 2 ? 1.6 : 0)], MAHOGANY, (_, __, u, v) => 5.6 - u * 2 - v, { ink: true, soft: true }).dot(fx - 0.25, 84.6, BONE, 5); }
  }
}
/** A pot roast. It sat for this all day. */
function smallRoast(p: Paint): void {
  gilt(p, 148, 14, 52, 35, { hang: 7 });
  p.box(152, 18, 44, 27, STUFF.oldWood, (x, y, u, v) => 1.4 + (1 - Math.hypot(u - 0.4, v - 0.4)) * 1.4 + (cloud(x / 9, y / 9, 3) - 0.5) * 1.4).box(152, 37, 44, 8, WINE, (_, __, ___, v) => 3.4 - v * 1.4);
  p.oval(174, 40, 15, 2.6, STUFF.chrome, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1 });
  p.fill([162, 39.5, 162, 34.5, 166, 30.5, 173, 31.5, 179, 30, 184.5, 34.5, 187, 39.5], MEAT, (x, y, u, v) => 4.8 - u * 1.8 - v * 1.8 + ((x + y) % 9 === 0 ? -0.9 : 0), { soft: true, ink: true, edge: 1 });
  // String, and the look of somebody who would like to lie down.
  for (const x of [169, 179]) p.line([x, 31, x + 0.6, 39], BONE, 5); for (const x of [171.5, 176]) p.line([x - 1, 35, x + 1, 35.4], STUFF.night, 0); p.line([172.4, 37.6, 175.4, 37.4], STUFF.night, 0);
  for (const x of [160, 187]) p.fill([x - 2, 40.4, x - 1, 38.4, x + 2, 38.6, x + 2.6, 40.4], STUFF.brick, 5.4, { ink: true });
}
function roast(p: Paint): void {
  gilt(p, 224, 13, 68, 36, { hang: 6 });
  p.box(228, 17, 60, 28, STUFF.oldWood, (x, y, u, v) => 1.2 + (1 - Math.hypot(u - 0.55, v - 0.4)) * 1.6 + (cloud(x / 9, y / 9, 8) - 0.5) * 1.4).box(228, 37, 60, 8, BONE, (x, _, __, v) => 3.6 - v * 1.6 + (x % 18 < 3 ? -0.7 : 0));
  p.oval(258, 39, 24, 3.6, STUFF.chrome, (_, __, u) => 5.6 - u * 2, { ink: true, edge: 1 });
  p.fill([240, 38.5, 240.5, 31, 246, 25.5, 257, 24, 268, 27.5, 274, 34, 275, 38.5], MEAT, (x, y, u, v) => 5.6 - u * 2 - v * 2 + (((x + y) % 9 === 0 || (x - y + 900) % 9 === 0) ? -1 : 0), { soft: true, ink: true, edge: 1 }).fill([273, 34, 281, 30, 283.5, 31, 282.5, 33, 284, 34.5, 281.5, 35.5, 274, 38], BONE, 5, { ink: true, soft: true });
  for (const x of [237, 242, 272, 277]) p.ball(x, 39.4, 2.2, 1.8, GREENWARE, {}, 4);
  // A slice is missing, and the painter has painted that as well.
  p.fill([247, 26, 250, 25, 251.5, 38, 246, 38], MEAT, 2).oval(249, 31.5, 1.2, 2, BONE, 5);
}
function table(p: Paint): void {
  p.shadow(224, 105, 100, 4, 3);
  for (const x of [141, 303]) p.fill([x, 88, x + 6, 88, x + 4.6, 96, x + 6, 104, x, 104, x + 1.4, 96], MAHOGANY, (_, __, u) => 5 - u * 2.6, { ink: true }).ball(x + 3, 103.4, 3, 1.8, BRASS, { ink: true }, 3.6);
  for (let k = 0; k < 4; k++) { const x = 160 + k * 38; p.box(x, 86, 13, 9, MAHOGANY, 2, { ink: true }).box(x + 1, 95, 2, 9, MAHOGANY, 2.4, { ink: true }).box(x + 10, 95, 2, 9, MAHOGANY, 1.6, { ink: true }); }
  // White linen, starched until it gave up.
  p.fill([130, 90, 132, 79, 316, 79, 318, 90, 313, 88.4, 306, 91, 298, 88.4, 289, 91, 281, 88.4, 272, 91, 263, 88.4, 254, 91, 245, 88.4, 236, 91, 227, 88.4, 218, 91, 209, 88.4, 200, 91, 191, 88.4, 182, 91, 173, 88.4, 164, 91, 155, 88.4, 146, 91, 138, 88.4], BONE, (x, _, u, v) => 4.8 - v * 1.6 - Math.abs(u - 0.5) * 1.2 + (x % 18 < 5 ? -1.1 : x % 18 < 7 ? 0.5 : 0), { ink: true });
  p.fill([132, 79.5, 137, 75, 311, 75, 316, 79.5], BONE, (x, y, u) => 5.9 - Math.abs(u - 0.5) * 1.6 + (cloud(x / 12, y / 3, 4) > 0.66 ? -0.6 : 0), { ink: true, edge: 0.8 });
  for (let k = 0; k < 8; k++) {
    const x = 145 + k * 22.4;
    p.oval(x, 77, 7, 1.7, BONE, 3.4).oval(x, 76.6, 6, 1.5, STUFF.glass, (_, __, u) => 6.8 - u * 1.4, { ink: true }).oval(x, 76.6, 4.6, 0.9, STUFF.glass, 5);
    // A napkin folded as a bird, or as a fin.
    p.fill([x - 3, 76, x - 2.4, 71.5, x + 0.4, 68.5, x + 0.6, 72, x + 3, 70.4, x + 2.6, 76], BONE, (_, __, u) => 6.6 - u * 2.4, { ink: true });
// A card with a name on it, and a glass somebody has tuned.
    p.fill([x - 8.4, 79, x - 7.8, 76.4, x - 4.2, 76.4, x - 3.6, 79], STUFF.paper, 6, { ink: true }).box(x - 7.2, 77.5, 2.4, 0.5, STUFF.night, 2);
    p.box(x + 7, 73.5, 0.5, 4, STUFF.glass, 6).fill([x + 5.5, 69.5, x + 9, 69.5, x + 8.4, 73.5, x + 6, 73.5], STUFF.glass, (_, __, u) => 6.6 - u * 2.4, { ink: true }).box(x + 5.5, 77, 3.5, 0.5, STUFF.glass, 6);
  }
  for (const x of [195, 251]) {
    p.fill([x - 4.5, 76, x - 2, 74, x + 2, 74, x + 4.5, 76], STUFF.chrome, (_, __, u) => 6 - u * 2.6, { ink: true, edge: 1 }).line([x, 74, x, 62], STUFF.chrome, (_, y) => (y % 9 < 2 ? 7 : 5), 3).line([x - 7, 61, x - 7, 64, x - 4, 66.4, x, 65.5, x + 4, 66.4, x + 7, 64, x + 7, 61], STUFF.chrome, 5, 2, { soft: true });
    for (const d of [-7, 0, 7]) { const y = d ? 56 : 52; p.box(x + d - 1, y, 2, (d ? 61 : 62) - y, BONE, (_, __, u) => 6.4 - u * 2, { ink: true }).box(x + d - 2, (d ? 61 : 62) - 0.5, 4, 1, STUFF.chrome, 6, { ink: true }).line([x + d - 1, y + 1, x + d - 1.5, y + 5], BONE, 6); }
  }
  // A tureen. The lid moves a little when you aren't looking.
  p.oval(223, 76.6, 10, 1.6, STUFF.chrome, 4).fill([214, 69, 232, 69, 230, 75.5, 216, 75.5], STUFF.chrome, (_, __, u, v) => 6.4 - Math.abs(u - 0.3) * 4 - v, { ink: true, edge: 1 }).fill([214.5, 68.5, 218, 64.6, 223, 63.4, 228, 64.6, 231.5, 68.5], STUFF.chrome, (_, __, u, v) => 6.6 - Math.abs(u - 0.3) * 4 - v, { ink: true, soft: true }).ball(223, 62.4, 1.4, 1.4, BRASS, { ink: true }, 4.4);
}
function tank(p: Paint): void {
  p.shadow(376, 104, 34, 3.6, 2.8).box(347, 80, 57, 24, MAHOGANY, (_, __, u) => 4.2 - u * 1.4, { ink: true, edge: 1.3, grain: (x, y) => (cloud(x / 2.4, y / 30, 24) > 0.64 ? -0.8 : 0) });
  for (const x of [350, 377]) p.box(x, 83, 24, 18, MAHOGANY, 2, { edge: -1.4 }).box(x + 2, 85, 20, 14, MAHOGANY, 3.6, { edge: 1.3 }); for (const x of [372.5, 378.5]) p.oval(x, 92, 1.1, 1.1, BRASS, 6, { ink: true });
  p.box(345, 76, 61, 5, MAHOGANY, (_, __, ___, v) => 5.6 - v * 3, { ink: true, edge: 1 });
  p.box(346, 36, 59, 41, IRON, 4, { ink: true, edge: 1.3 }).box(348, 38, 55, 37, WATER, (x, y, u, v) => 4.6 - v * 2.6 - Math.abs(u - 0.5) * 0.8 + (cloud(x / 10, y / 24, 7) - 0.5) * 1.6, { glows: true });
  p.box(348, 38, 55, 2, WATER, 7, { glows: true }).box(344.5, 33.5, 62, 3.5, IRON, (_, __, ___, v) => 5.4 - v * 3, { ink: true, edge: 1 });
  for (let i = 0; i < 120; i++) p.px(Math.round((348.5 + chance(i, 1, 31) * 54) * S), Math.round((71.5 + chance(i, 2, 31) ** 0.6 * 3.4) * S), BRASS, 2.6 + chance(i, 3, 31) * 3.4, true);
  // A very small castle, with the door bolted from inside.
  p.box(392, 64, 8, 9, STUFF.dirt, (_, __, u) => 5 - u * 2, { glows: true }).box(391, 61, 3, 12, STUFF.dirt, 5, { glows: true }).box(398, 62, 3, 11, STUFF.dirt, 3.4, { glows: true }).box(395, 68.5, 2, 4.5, STUFF.night, 0, { glows: true });
  p.line([351, 41, 351, 72], WATER, 7).line([353, 41, 353, 58], WATER, 6);
}
function piano(p: Paint): void {
  const EBONY = ['#07060f', '#0f0c1c', '#1a152c', '#28203e', '#3a2f54', '#54476e', '#7c6e94', '#c0b4c8'];
  p.shadow(441, 104, 36, 3.6, 2.8);
  p.box(410, 50, 62, 53, EBONY, (x, _, u, v) => 3.6 - u * 1.4 - v * 0.8 + ((x + 60) % 70 < 7 ? 1 : 0), { ink: true, edge: 1.4 }).box(408, 47.5, 66, 3.5, EBONY, (_, __, ___, v) => 6 - v * 3, { ink: true, edge: 1 });
  for (const x of [413, 453]) p.box(x, 54, 16, 17, EBONY, 1.6, { edge: -1.4 }).oval(x + 8, 62.5, 5, 6, BRASS, 3, { holes: (a, b) => Math.hypot((a / S - x - 8) / 3.8, (b / S - 62.5) / 4.8) < 1 });
  // Music. The last bar has been crossed out.
  p.fill([431, 69, 430.5, 55.5, 441, 56.6, 451.5, 55.5, 451, 69, 441, 70], STUFF.paper, (_, __, u) => 5.8 - Math.abs(u - 0.5) * 1, { ink: true }).line([441, 56.6, 441, 70], STUFF.paper, 2);
  p.text('AG', 436, 60, STUFF.night, 0.6, { font: 'tiny' }).text('AIN.', 446.5, 60, STUFF.night, 0.6, { font: 'tiny' });
  for (const x of [432.5, 443]) for (const y of [64, 66.4]) p.box(x, y, 7, 0.5, STUFF.night, 3);
  p.box(429, 70, 24, 1.5, BRASS, 5, { ink: true });
  p.fill([406, 80, 408, 74, 474, 74, 476, 80, 476, 83, 406, 83], EBONY, (_, __, ___, v) => 4.6 - v * 3, { ink: true, edge: 1 }).fill([409, 79.5, 410.4, 75, 471.6, 75, 473, 79.5], BONE, (x, _, __, v) => 6 - v * 0.8 - (x % 5 === 0 ? 2.6 : 0));
  for (let x = 412, k = 0; x < 470; x += 2.5, k++) if (![2, 6].includes(k % 7)) p.box(x, 75, 1.5, 2.5, STUFF.night, 0.6);
  for (const x of [412, 464]) p.fill([x, 83, x + 6, 83, x + 4, 92, x + 6, 104, x, 104, x + 2, 92], EBONY, (_, __, u) => 5 - u * 2.6, { ink: true }); for (const x of [436, 443]) p.box(x, 99, 3, 2, BRASS, 5, { ink: true, edge: 1 });
  // A metronome on top. Its arm is never still for long.
  p.fill([411, 47.5, 413.4, 38.5, 418.6, 38.5, 421, 47.5], MAHOGANY, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1.2 }).fill([414, 45.5, 415, 40, 417, 40, 418, 45.5], STUFF.night, 1);
  p.oval(460, 46, 4, 1.4, BONE, 4).ball(460, 43, 3.6, 3.6, STUFF.glass, { ink: true }, 4).fill([457, 41, 458, 36, 460, 38.4, 461.6, 35, 463, 40.6], STUFF.red, (_, __, u) => 4.4 - u * 2, { ink: true });
}

export const dining: Art = {
  air: 'house',
  light: { tint: '#f6e0c4', shade: '#8f8cba', rim: '#ffc476', from: 1, ground: 0.5 },
  lamps: [{ x: 224, y: 56, r: 130, color: '#ffae48', power: 0.5 }, { x: 376, y: 56, r: 60, color: '#4ac0b4', power: 0.4 }],
  layers: [{
    depth: 1,
    paint: (p, w) => {
      p.air('#c4c4d2', '#7c7cc0');
      walls(p, w, { paper: BOTTLE, motif: 'leaf', mid: 2.7, print: 1, seed: 11 });
      boardsIn(p, w, 100, WALNUT, 9);
      rug(p, 96, 106, 256, 25, WINE, BRASS, PLUM, 4);
      door(p, 8, { words: 'HALL', seed: 7 });
      smallRoast(p); roast(p);
      // A sideboard would go here. There's a pale patch where one went.
      p.tone([120, 20, 138, 20, 138, 44, 120, 44], 0.6);
      armchair(p);
      table(p);
      // One chair, pulled out for you.
      p.shadow(332, 105, 15, 2.6, 2.6);
      for (const [x, y] of [[321, 60], [337, 60]]) p.box(x, y, 2.5, 30, MAHOGANY, (_, __, u) => 6 - u * 3, { ink: true }).ball(x + 1.2, y - 1, 1.8, 1.8, BRASS, { ink: true }, 4);
      p.box(323, 62, 14, 4, MAHOGANY, 4.6, { ink: true, edge: 1.2 }).box(323, 78, 14, 3, MAHOGANY, 4, { ink: true, edge: 1.2 }); for (const x of [325.5, 329, 332.5]) p.box(x, 66, 1.5, 12, MAHOGANY, 4, { ink: true });
      p.fill([317, 90, 320, 86, 341, 86, 344, 90, 344, 92, 317, 92], STUFF.red, (_, __, u, v) => 5 - v * 2.6 - u, { ink: true, edge: 1 }); for (const x of [318, 340.5]) p.box(x, 92, 2.5, 13.5, MAHOGANY, (_, __, u) => 5.4 - u * 3, { ink: true }); p.box(320, 99, 21, 1.5, MAHOGANY, 2.6);
      tank(p); piano(p);
      sconce(p, 124, 38, 0.5); sconce(p, 324, 38, 0.5);
      p.lamp(223, 54, 92, '#ffac44', 0.85, 0.9, 2).lamp(223, 54, 36, '#ffe2a0', 0.4, 1, 1).lamp(223, 112, 104, '#ff9838', 0.5, 0.24, 1.3).lamp(376, 56, 46, '#38c0b0', 0.5, 1, 0.8).lamp(376, 108, 44, '#38c0b0', 0.4, 0.26, 1);
      corners(p, w, 0.6);
    },
  }],
  live: (l, t) => {
    CANDLES.forEach(([x, y], i) => flame(l, t + i * 3.3, x, y, i * 7, 0));
    for (const x of [195, 251]) l.glow(x, 50, 34, '#ffa840', 0.22 + 0.12 * drift(t * 5, x));
    flicker(l, t, 124, 38, 4, 18); flicker(l, t, 324, 38, 9, 18);
    // Weed, bubbles, and Harold.
    for (let k = 0; k < 7; k++) for (let j = 0; j < 14 + (k % 3) * 5; j++) l.box(353 + k * 3 + Math.sin(t * 1.2 + k + j * 0.22) * j * 0.16, 73 - j, 1.5, 1, j % 3 ? '#2f7c50' : '#5cae60');
    for (let i = 0; i < 6; i++) { const u = (t * (0.16 + i * 0.02) + i * 0.31) % 1; l.box(390 + Math.sin(u * 14 + i) * 1.5 - i * 2, 70 - u * 30, 1, 1, '#c8f4e0', 0.9); }
    const [sway, bob] = [Math.round(Math.sin(t * 0.35) * 12) / 2, Math.round(Math.sin(t * 0.9) * 3) / 2];
    const [hx, hy] = [360 + sway, 47 + bob];
    l.put('dining harold', 0, 0, 34, 24, (p) => {
      const SCALE = ['#1a0c20', '#3c1a2c', '#6a2c34', '#9c4a3a', '#cc7444', '#eca25c', '#fcd08c', '#fff0cc'];
      p.fill([26, 11, 33, 4, 31.5, 12, 33.5, 20, 26, 14], SCALE, (_, __, u) => 4.6 - u * 1.6, { soft: true, ink: true, glows: true, grain: (_, y) => (y % 4 === 0 ? -1 : 0) }).fill([10, 5, 15, 0.5, 21, 2, 23, 6], SCALE, 3.4, { ink: true, glows: true, soft: true, grain: (x) => (x % 4 === 0 ? -1 : 0) });
      p.fill([2, 13, 4, 7, 10, 3.6, 18, 4, 25, 9, 28, 12, 24, 17, 16, 21, 8, 20.6, 3, 17], SCALE, (x, y, u, v) => 5.4 - v * 3 - u * 0.4 + (u > 0.35 && ((x + (y % 6 < 3 ? 0 : 2)) % 5 === 0) ? -0.9 : 0), { soft: true, ink: true, glows: true });
      p.fill([14, 14, 19, 13, 20, 17, 15, 18], SCALE, 3, { soft: true, ink: true, glows: true });
      for (const x of [5.4, 12]) p.oval(x, 10.4, 2.6, 2.8, BONE, 6.4, { glows: true, ink: true });
      p.line([3.4, 16.8, 6, 15.6, 9, 15.4, 11.4, 16.6], STUFF.night, 0, 2, { glows: true });
    }, { dx: hx, dy: hy });
    // He looks around the room, and then at you. He has eyebrows, and he's using them.
    const gaze = Math.round(Math.sin(t * 0.43) * 2.4) / 2;
    for (const [i, x] of [5.4, 12].entries()) {
      l.box(hx + x - 0.75 + gaze, hy + 9.6, 1.5, 2, '#050812');
      const up = Math.sin(t * 0.8) > 0.4 ? i * 1.5 : 0;
      l.line(hx + x - 2.6, hy + (i ? 7.6 : 6) - up, hx + x + 2.2, hy + (i ? 6 : 7.6) - up, '#2a1020', 1, 3);
    }
    l.glow(376, 56, 44, '#3cd0bc', 0.14 + 0.05 * Math.sin(t * 1.1));
    for (let i = 0; i < 10; i++) l.box(349 + ((i * 11 + t * 5) % 53), 39 + Math.sin(t * 2 + i) * 0.5, 3, 0.5, '#e0fff0', 0.5);
    // It stops when it's looked at. It's looked at about half the time.
    const a = t % 11 < 6 ? Math.sin((t % 11) * Math.PI * 1.6) * 0.5 : 0.28;
    l.line(416, 46, 416 + Math.sin(a) * 9, 46 - Math.cos(a) * 9, '#f2c456').box(415.5 + Math.sin(a) * 6, 45.5 - Math.cos(a) * 6, 1.5, 1.5, '#fffad0');
    if (drift(t * 2, 15) > 0.84) l.box(222, 62 - 0.5, 2, 0.5, '#fce484');
  },
};
