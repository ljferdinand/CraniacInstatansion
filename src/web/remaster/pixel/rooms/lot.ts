/** The lot: 960 by 136, on a warm night. */
import { type Paint, S, STUFF, type Stuff, bricks, brushed, chance, cloud, planks, rough } from '../paint.ts';
import { drift } from '../live.ts';
import { type Food, food } from '../things.ts';
import { frame } from '../../roto/bones.ts';
import { GROWN } from '../../roto/cast.ts';
import { Figure, SHEET } from '../../roto/figure.ts';
import { CALM } from '../../roto/head.ts';
import { type Art, clump, fence, grass, gravel, hills, rut, signpost, sky, trees } from './art.ts';

const FAR = ['#151440', '#1c1a4c', '#242058', '#2e2766', '#3a3074', '#4c3c86', '#65509a', '#8a6cac'];
const MID = ['#0e0f30', '#14153c', '#1a1b48', '#222352', '#2c2d60', '#3a3c70', '#4e5284', '#6c74a0'];
const NEAR = ['#090b22', '#0d122e', '#121a3a', '#192644', '#22344e', '#2f4858', '#446462', '#6a8a70'];
const BOOTH = ['#181c3c', '#232a50', '#303a64', '#424d78', '#58668e', '#7484a6', '#98aabe', '#c8d4d8'];

const wheel = (p: Paint, x: number, y: number, r = 9.5) => {
  p.oval(x, y, r, r, STUFF.rubber, (a, b) => { const d = Math.hypot(a / S - x, b / S - y) / r; return d > 0.9 ? 3 - (b / S - y) / r : d > 0.84 ? 1 : 2.4 - ((b / S - y) / r) * 1.2; });
  p.oval(x, y, r * 0.68, r * 0.68, STUFF.cream, (_, __, u, v) => 5.6 - v * 2.2 - u * 0.6);
  p.oval(x, y, r * 0.52, r * 0.52, STUFF.chrome, (a, b, u, v) => { const t = Math.atan2(v - 0.5, u - 0.5); return 4 + Math.cos(t * 2 + 1.4) * 2 - v * 1.4 + (Math.cos(t * 12) > 0.5 ? -0.8 : 0); }, { edge: -1.4 });
  p.oval(x, y, r * 0.2, r * 0.2, STUFF.chrome, (_, __, u, v) => 7 - (u + v) * 2.6, { ink: true });
};
/** Painted steel that has the evening in it: sky on top, a dark line where the world ends, then the ground. */
const polish = (bow = 0) => (x: number, y: number, u: number, v: number): number => {
  const at = v + bow * (u - 0.5) ** 2;
  return (at < 0.1 ? 6.4 : at < 0.2 ? 5.3 : at < 0.42 ? 4.5 - at : at < 0.5 ? 5.2 : at < 0.6 ? 3 : at < 0.82 ? 3.1 : 2.1) + (cloud(x / 24, y / 2, 61) - 0.5) * 0.7;
};
const glassy = (x: number, y: number, _: number, v: number): number => 1.6 + v * 2.6 + ((x + y) % 46 < 9 ? 1.8 : (x + y) % 46 < 12 ? 0 : (x + y) % 46 < 14 ? 1.5 : 0);

function snackBar(p: Paint): void {
  p.shadow(130, 98, 112, 7, 2.4);
  // The projection booth, up on the roof, with a light on.
  p.box(48, 1, 66, 28, BOOTH, (_, y, u) => 3.6 - u * 0.9 - (y % 7 === 0 ? 1.7 : 0) + (y % 7 === 1 ? 0.9 : 0), { edge: 1, ink: true }).wear(48, 1, 66, 28, -0.8, 13, 3).fall(48, 2, 66, 5, -1.4);
  p.box(45, -2, 72, 4, STUFF.purple, (_, __, u, v) => 3.4 - v * 2 - u, { edge: 1.4, ink: true });
  for (let x = 47; x < 116; x += 5) p.box(x, -1, 0.5, 2.5, STUFF.purple, 0.8);
  p.box(58, 6, 15, 22, BOOTH, 2.4, { edge: 1, ink: true }).box(60, 8, 11, 7, BOOTH, 2, { edge: -1.2 }).box(60, 17, 11, 9, BOOTH, 2, { edge: -1.2 }).oval(70.5, 16.5, 0.8, 0.8, STUFF.gold, 6);
  p.box(90, 4, 20, 12, STUFF.wood, 3, { edge: 1, ink: true }).box(91.5, 5.5, 17, 9, STUFF.lamp, (_, __, u, v) => 4.6 + (1 - Math.hypot(u - 0.6, v - 0.3)) * 2.2, { glows: true });
  p.box(99.5, 5.5, 1, 9, STUFF.wood, 1.6).box(91.5, 9.5, 17, 0.5, STUFF.wood, 1.6);
  // The projector's silhouette.
  p.box(94, 11, 4, 3.5, STUFF.wood, 1).oval(95, 9.6, 1.8, 1.8, STUFF.wood, 1).oval(97.6, 8.4, 1.4, 1.4, STUFF.wood, 1);
  p.box(88, 16, 24, 1.5, STUFF.wood, 4, { edge: 1, ink: true });
  // A vent, and an aerial.
  p.box(77, 9, 9, 7, BOOTH, (_, y) => (y % 3 === 0 ? 0.6 : 3.4), { ink: true });
  // Brick by brick.
  p.box(32, 32, 196, 64, STUFF.brick, (_, __, ___, v) => 3.7 - Math.abs(v - 0.45) * 1, { grain: bricks(18, 8, 4), ink: true }).wear(32, 32, 196, 64, -0.9, 30, 7, 0.55).wear(32, 32, 196, 64, 0.8, 23, 19, 0.35);
  p.fall(32, 38, 196, 14, -2.3, 0).fall(32, 84, 196, 12, 0, -1.5).box(32, 92, 196, 4, STUFF.steel, (_, __, ___, v) => 3 - v * 2, { grain: rough(1, 4, 3), edge: 1 });
  // Streaks under the gutter.
  for (let i = 0; i < 26; i++) { const x = 34 + chance(i, 1, 51) * 190; p.fall(x, 38, 0.5 + chance(i, 2, 51), 8 + chance(i, 3, 51) * 26, -1.3, 0); }
  // An awning in stripes.
  for (let x = 28, k = 0; x < 232; x += 8.5, k++) {
    const c: Stuff = k % 2 ? STUFF.red : STUFF.cream;
    p.fill([x + 1, 24, x + 9.5, 24, x + 8.5, 34, x, 34], c, (_, __, u, v) => 5.4 - v * 2 - u * 0.7 + (v < 0.1 ? 0.8 : 0));
    p.fill([x, 34, x + 8.5, 34, x + 8.5, 37, x + 7, 39, x + 4.25, 40, x + 1.5, 39, x, 37], c, (_, __, u, v) => 3.8 - v * 1.2 - Math.abs(u - 0.4) * 1.4);
  }
  p.box(28, 33.5, 204, 0.5, STUFF.brick, 1.4).box(27, 23, 207, 2, STUFF.chrome, (_, y) => 5 - (y & 1) * 2, { ink: true });
  for (let x = 28; x < 232; x += 1) p.dot(x, 40 - Math.abs(((x - 28) % 8.5) - 4.25) * 0.35, STUFF.gold, 3 + (x % 2));
  // A window with popcorn in it.
  p.box(58, 45, 36, 29, STUFF.wood, 3.4, { edge: 1.4, ink: true }).box(60, 47, 32, 25, STUFF.wood, 1).box(61, 48, 30, 23, STUFF.lamp, (_, __, u, v) => 5.4 - Math.hypot(u - 0.5, v - 0.15) * 2.4, { glows: true });
  p.box(77, 52, 12, 19, STUFF.red, (_, __, u) => 4 - u * 1.6, { edge: 1 }).box(78.5, 55, 9, 10, STUFF.lamp, 6, { glows: true }).box(76, 50, 14, 2.5, STUFF.red, 5, { ink: true });
  for (let i = 0; i < 46; i++) p.ball(79 + chance(i, 1, 61) * 8, 64.6 - chance(i, 2, 61) * 4.4, 0.9, 0.9, ['#a8683c', '#d89c50', '#f0c470', '#fae09a', '#fff2c8', '#fffce8', '#ffffff', '#ffffff'], {}, 4);
  p.box(82, 55, 2, 2, STUFF.chrome, 4).box(63, 65, 11, 6, STUFF.wood, 3, { edge: 1 });
  for (let k = 0; k < 4; k++) p.fill([63.5 + k * 2.7, 59, 65.7 + k * 2.7, 59, 65.3 + k * 2.7, 65, 63.9 + k * 2.7, 65], STUFF.red, (x) => (x % 3 ? 3.4 : 6.6));
  p.box(75.5, 48, 1, 23, STUFF.wood, 1.6).box(61, 58, 15, 0.5, STUFF.wood, 1.6).tone([61, 69, 69, 48, 74, 48, 66, 71], 0.8).box(57, 74, 38, 2, STUFF.wood, 5, { edge: 1, ink: true });
  p.text('POP', 68.5, 53, STUFF.red, 2.6, { font: 'tiny' });
  // The door stands open.
  p.box(102, 40, 36, 56, STUFF.wood, 3.4, { edge: 1.4, ink: true }).box(105, 43, 30, 53, STUFF.lamp, (_, __, u, v) => 6 - v * 3 - Math.abs(u - 0.5) * 1.2, { glows: true });
  // Inside: the counter, a menu, bottles, and a floor like a checkerboard.
  p.box(117, 47, 15, 9, STUFF.night, 2, { edge: 1 });
  for (let k = 0; k < 4; k++) p.box(118.5, 48.5 + k * 2, 5 + chance(k, 1, 4) * 3, 0.5, STUFF.cream, 6).box(129, 48.5 + k * 2, 1.5, 0.5, STUFF.gold, 6);
  p.box(118, 69, 17, 14, STUFF.teal, (_, __, ___, v) => 5 - v * 2, { edge: 1 }).box(117.5, 67.5, 17.5, 2, STUFF.chrome, 6);
  for (const [x, c] of [[121, STUFF.red], [123.5, STUFF.leaf], [126, STUFF.gold], [129, STUFF.red]] as const) p.box(x, 62, 1.5, 5.5, c, 4, { edge: 1 }).dot(x + 0.5, 61.5, c, 6);
  for (let y = 84; y < 96; y += 2) for (let k = 0; k < 9; k++) { const w = 3.2 + (y - 84) * 0.12; const x = 120 + (k - 4.5) * w; if (x > 104.5 && x + w < 136 && (k + (y >> 1)) % 2) p.box(x, y, w, 2, STUFF.brick, 4.6); }
  p.fill([105, 43, 117, 46, 117, 93, 105, 96], STUFF.red, (_, __, u) => 2 + u * 1, { edge: 1, ink: true }).fill([107.5, 49, 114.5, 50.2, 114.5, 66, 107.5, 66], STUFF.lamp, 5, { edge: -1, glows: true }).box(110.5, 50, 0.5, 16, STUFF.red, 1).fill([107.5, 72, 114.5, 72, 114.5, 87, 107.5, 88.5], STUFF.red, 1.6, { edge: -1 }).oval(115.5, 70, 0.8, 1.6, STUFF.gold, 6);
  p.box(103, 95, 34, 1.5, STUFF.steel, 4, { edge: 1 });
  // A menu board, and somebody's poster.
  p.box(144, 48, 20, 28, STUFF.wood, 3, { edge: 1.2, ink: true }).box(145.5, 49.5, 17, 25, STUFF.night, (x, y) => 2 + (cloud(x / 9, y / 3, 8) > 0.6 ? 0.8 : 0));
  p.text('EATS', 154, 53, STUFF.cream, 6, { font: 'tiny' });
  for (let k = 0; k < 6; k++) p.box(147, 57 + k * 2.5, 6 + chance(k, 2, 4) * 3, 0.5, STUFF.cream, 4.6).box(159, 57 + k * 2.5, 2, 0.5, STUFF.gold, 5);
  p.box(153, 71, 5, 1, STUFF.red, 5);
  // The restroom, round the side.
  p.box(170, 41, 36, 55, STUFF.wood, 2.2, { edge: 1, ink: true }).box(173, 44, 30, 52, STUFF.teal, (x, y, u) => 3.8 - u * 0.9, { edge: 1.3, grain: rough(0.35, 7, 8) });
  for (const [y, h] of [[48, 18], [71, 20]]) p.box(177, y, 22, h, STUFF.teal, 2.8, { edge: -1.5 }).box(178.5, y + 1.5, 19, h - 3, STUFF.teal, 3.4, { edge: 1, grain: rough(0.3, 5, 9) });
  p.box(173, 90, 30, 5, STUFF.chrome, (x) => 3 - (x % 9 === 0 ? 1 : 0), { edge: 1 }).oval(199.5, 69, 1.7, 1.7, STUFF.gold, (_, __, u, v) => 7 - (u + v) * 2.4, { ink: true });
  p.wear(173, 76, 30, 20, -1, 8, 31, 0.3).box(176, 31.5, 24, 9.5, STUFF.cream, 5, { edge: 1, ink: true }).text('WC', 188, 36, STUFF.night, 1);
  p.box(207, 58, 12, 15, STUFF.gold, (_, __, u) => 4.6 - u * 2, { edge: 1.3, ink: true }).box(209, 60, 8, 4, STUFF.red, 3).text('10¢', 213, 62, STUFF.cream, 6, { font: 'tiny' }).box(212, 66, 2, 4, STUFF.night, 1, { edge: -1 });
  // A lamp over it, and its wire.
  p.line([222, 46, 226, 46, 226, 40], STUFF.steel, 1, 2).fill([217, 49, 219, 46, 224, 46, 226, 49], STUFF.teal, 3.6, { edge: 1, ink: true }).box(219.5, 49.5, 4, 1, STUFF.lamp, 7, { glows: true });
  // The ladder to the booth.
  for (let y = 25; y < 96; y += 6) { p.box(35, y, 13, 1.5, STUFF.steel, (_, b) => 5.4 - (b & 1) * 2.6, {}); p.tone([35.5, y + 2, 48, y + 2, 48, y + 3, 35.5, y + 3], -1); }
  for (const x of [34, 46]) { p.fall(x + 2, 42, 1, 54, -1.2, -1.2, true); p.box(x, 18, 2.5, 79, STUFF.steel, (_, __, u) => 6 - u * 4, { ink: true }); }
  // The sign's box. Its letters are alight, so they're drawn as the game runs.
  p.box(128, 20, 3, 6, STUFF.night, 2).box(212, 20, 3, 6, STUFF.night, 2);
  p.box(119, 2, 106, 21, STUFF.purple, 1.6, { edge: 1.8, ink: true }).box(121, 4, 102, 17, STUFF.night, (x, y) => 1.4 + (cloud(x / 19, y / 7, 3) > 0.6 ? 0.8 : 0), { edge: -1 });
  p.sign('snackBar', 172, 12.5, ['#170b1c', '#2c1226', '#441a34', '#5e2440'], 5);
  // Crates and a bin by the wall.
  p.shadow(150, 97, 12, 2.4, 1.6).box(143, 83, 15, 13, STUFF.wood, 3.8, { edge: 1.3, ink: true, grain: (_, y) => (y % 9 === 0 ? -2.4 : 0) }).box(143, 83, 2, 13, STUFF.wood, 4.6).box(156, 83, 2, 13, STUFF.wood, 3).text('ICE', 150.5, 89.5, STUFF.red, 2.6, { font: 'tiny' });
  p.box(238, 78, 13, 19, STUFF.steel, (x, _, u) => 5 - u * 3.4 - (x % 5 === 0 ? 1.3 : 0), { ink: true }).box(236.5, 75.5, 16, 3, STUFF.steel, (_, __, u) => 6 - u * 3, { ink: true, edge: 0.8 }).box(242, 74, 5, 2, STUFF.steel, 4, { ink: true });
  clump(p, 31, 94, 5, NEAR, 3, 5);
  p.lamp(120, 66, 50, '#ffb65c', 0.85, 1, 1.5).lamp(76, 60, 44, '#ffb65c', 0.75, 1, 1.4).lamp(120, 104, 60, '#ffa048', 1.15, 0.36, 2).lamp(76, 102, 44, '#ffa048', 0.6, 0.28, 1.6).lamp(100, 10, 26, '#ffb65c', 0.34).lamp(221.5, 54, 30, '#ffcf80', 0.95).lamp(222, 100, 30, '#ffbe70', 0.6, 0.28).lamp(172, 14, 66, '#ff4a78', 0.3, 0.7, 1);
}

function convertible(p: Paint): void {
  p.shadow(318, 105, 76, 6.5, 3.2);
  // Red seats, and the folded roof behind them.
  p.fill([300, 82, 302, 78, 342, 76, 352, 82], STUFF.night, 2);
  p.fill([335, 83, 337, 71, 340, 67, 349, 67.5, 351.5, 71, 352, 83], STUFF.red, (x, _, u, v) => 4.8 - u * 1.8 - v * 1.2 + (x % 7 === 0 ? -1.4 : x % 7 === 1 ? 0.7 : 0), { soft: true, ink: true, edge: 1 });
  p.fill([352, 82, 353, 77, 357, 75, 366, 75.5, 372, 79, 373, 82], STUFF.cream, (x, _, u, v) => 4.6 - v * 2.6 + ((x - Math.round(v * 9)) % 9 === 0 ? -1.5 : 0), { soft: true, ink: true });
  // Steering wheel, dash.
  p.fill([297, 82, 299, 77, 306, 77, 308, 82], STUFF.rubber, 2.4, { ink: true }).line([304, 79, 307, 72], STUFF.chrome, 4, 2).line([303, 76, 306, 70, 311, 68.5], STUFF.cream, 5, 2, { soft: true });
  p.fill([256, 97, 256.5, 88, 259, 84, 266, 82, 292, 80.8, 300, 81, 368, 81, 376, 83, 378.5, 88, 378, 98, 362, 102, 262, 102], STUFF.teal, polish(0.1), { ink: true, edge: 0.6 });
  // A fin, and a lot of chrome.
  p.fill([346, 83, 381, 76.5, 380, 84, 362, 87], STUFF.teal, (_, __, ___, v) => 6 - v * 3.4, { edge: 1, ink: true }).fill([376, 80, 380, 79, 379, 86, 376, 86], STUFF.red, (_, __, ___, v) => 6.6 - v * 3, { ink: true, glows: true });
  p.fill([258, 90, 300, 89.4, 340, 90, 376, 90, 376, 91.5, 258, 91.5], STUFF.chrome, (x, y) => 6 - (y & 1) * 1.6 - (cloud(x / 20, 0, 5) > 0.6 ? 1.6 : 0)).tone([258, 92, 376, 92, 376, 93, 258, 93], -1.3);
  p.line([300, 83, 299, 100], STUFF.teal, 0.6).line([337, 83, 338, 100], STUFF.teal, 0.6).line([300.5, 83, 299.5, 100], STUFF.teal, 5).line([337.5, 83, 338.5, 100], STUFF.teal, 5).box(328, 86, 6, 1.5, STUFF.chrome, (_, y) => 7 - (y & 1) * 3, { ink: true });
  p.text('Comet', 313, 95.5, STUFF.chrome, 5.6, { font: 'tiny' });
  for (const x of [253, 365]) p.fill([x, 95, x + 1, 94, x + 15, 94, x + 16, 96, x + 15, 99, x + 1, 99], STUFF.chrome, (_, __, u, v) => (v < 0.3 ? 7 : v < 0.5 ? 5 : v < 0.65 ? 1.6 : 3.4) - u * 0.6, { ink: true });
  p.oval(259.5, 87, 3, 3.6, STUFF.chrome, 5.4, { ink: true }).oval(259, 87, 2, 2.6, STUFF.cream, (_, __, u, v) => 6.6 - (u + v) * 1.4);
  // The windshield, with the sky in it.
  p.fill([286, 82, 296, 65, 300.5, 65, 294, 82], STUFF.glass, (x, y) => 4 + ((x + y * 2) % 17 < 5 ? 1.6 : 0), { holes: (x, y) => ((x + y) & 1) === 0 }).line([286, 82, 296.5, 65, 300.5, 65], STUFF.chrome, 6, 2).line([300.5, 65, 294, 82], STUFF.chrome, 4, 1);
  for (const x of [281, 353]) { p.oval(x, 97.5, 11.5, 10.5, STUFF.night, 0.6); wheel(p, x, 98.5); }
  p.line([376, 78, 378, 50], STUFF.chrome, 4, 1).dot(378, 50, STUFF.chrome, 7);
}

/** A speaker on a pole. */
function speaker(p: Paint, x: number, torn: boolean): void {
  p.shadow(x + 8, 105.5, 11, 2.6, 2.4);
  p.box(x + 6.5, 66, 3, 39, STUFF.steel, (_, __, u) => 6 - u * 4, { ink: true }).fill([x + 2, 106, x + 4, 103, x + 12, 103, x + 14, 106], STUFF.steel, (_, __, u) => 5 - u * 3, { edge: 1, ink: true });
  p.fill([x + 0.5, 58, x + 3, 55, x + 13, 55, x + 15.5, 58, x + 15.5, 72, x + 0.5, 72], STUFF.tile, (_, __, u, v) => 5 - u * 1.8 - v * 1.2, { edge: 1.3, ink: true, grain: rough(0.5, 5, x) });
  p.oval(x + 8, 62.8, 5.4, 5.4, STUFF.tile, 2, { edge: -1.6 }).oval(x + 8, 62.8, 4.6, 4.6, STUFF.night, 1.4);
  if (torn) {
    p.fill([x + 5, 59, x + 8, 62, x + 6, 66, x + 10, 64, x + 12, 66, x + 10, 61.5, x + 11, 59], STUFF.night, 0).line([x + 4, 60, x + 7, 62, x + 5, 65], STUFF.cream, 4).line([x + 12, 60, x + 10, 62], STUFF.cream, 3);
    p.line([x + 9, 65, x + 11, 69, x + 10, 74], STUFF.red, 4, 1, { soft: true }).line([x + 8, 65, x + 7, 70, x + 8, 72], STUFF.gold, 4, 1, { soft: true });
  } else p.oval(x + 8, 62.8, 4.6, 4.6, STUFF.tile, (_, y) => (y % 3 === 0 ? 5 : 1), {});
  p.oval(x + 4, 69.8, 1.3, 1.3, STUFF.gold, 5, { ink: true }).text('3', x + 11.5, 69.8, STUFF.night, 1, { font: 'tiny' });
  p.line([x + 3, 72, x, 80, x + 3, 90, x + 6, 96], STUFF.rubber, (_, y) => (y % 3 ? 1 : 4), 2, { soft: true });
}

const grained = (x: number, y: number) => (cloud(x / 34, y / 1.5, 23) > 0.62 ? -1.2 : cloud(x / 34, y / 1.5, 23) < 0.3 ? 0.7 : 0);
function wagon(p: Paint): void {
  p.shadow(515, 106, 94, 7, 3.4);
  // Roof rack, pillars and glass.
  for (const x of [482, 505, 528, 551, 574]) p.box(x, 58, 1.5, 5, STUFF.chrome, 2);
  p.box(477, 57, 104, 1.5, STUFF.chrome, (x, y) => 6.4 - (y & 1) * 3 - (x % 40 < 3 ? 2 : 0), { ink: true });
  p.fill([466, 81, 477, 64.5, 482, 61.5, 582, 61.5, 588, 64, 593, 81], STUFF.red, (_, __, u, v) => (v < 0.06 ? 6.4 : v < 0.14 ? 5 : 3.4) - u * 0.6, { ink: true });
  const glass = (...pts: number[]) => p.fill(pts, STUFF.chrome, 5).fill(pts.map((v, i) => v + (i % 2 ? (v > 75 ? -0.5 : 1) : v < (pts[0] + pts[4]) / 2 ? 0.5 : -0.5)), STUFF.glass, glassy);
  glass(472, 80, 481.5, 65, 510, 65, 510, 80);
  glass(514, 80, 514, 65, 547, 65, 547, 80);
  glass(551, 80, 551, 65, 582, 65, 586.5, 80);
  // Seats and a wheel behind it, and a dog that nods.
  for (const x of [497, 534]) p.fill([x, 79.5, x + 0.5, 73, x + 3, 71, x + 9, 71, x + 10, 74, x + 10, 79.5], STUFF.glass, 0.5, { soft: true });
  p.line([483, 79, 486, 73, 489, 72], STUFF.glass, 0.2, 2, { soft: true }).ball(570, 76.5, 2, 1.8, STUFF.wood).ball(573, 78.6, 3, 1.6, STUFF.wood);
  // The long body, half of it pretending to be wood.
  p.fill([440, 97, 440, 88, 443, 83.5, 452, 80.8, 470, 79.8, 590, 79.8, 593.5, 84, 593, 98, 584, 102, 448, 102], STUFF.red, polish(0.05), { ink: true, edge: 0.6 });
  p.fill([457, 85, 591, 85, 591, 96, 457, 96], STUFF.cream, 5, { edge: 1.2 }).fill([458.5, 86.5, 589.5, 86.5, 589.5, 94.5, 458.5, 94.5], STUFF.wood, (_, __, ___, v) => 4.8 - v * 1.4, { grain: grained, edge: -1 });
  for (const x of [484, 527, 560]) p.box(x, 86, 1.5, 9, STUFF.cream, (_, __, u) => 5.5 - u * 2);
  for (const x of [471, 512, 551]) p.line([x, 80.5, x + (x === 471 ? 1.5 : 0), 100], STUFF.red, 0.4).line([x + 0.5, 80.5, x + (x === 471 ? 2 : 0.5), 100], STUFF.red, 5);
  for (const x of [502, 541, 566]) p.box(x, 82.5, 7, 1.5, STUFF.chrome, (_, y) => 7 - (y & 1) * 2.4, { ink: true });
  p.oval(443.5, 87, 3.2, 3.8, STUFF.chrome, 5.4, { ink: true }).oval(443, 87, 2.2, 2.8, STUFF.cream, (_, __, u, v) => 6.8 - (u + v) * 1.5);
  p.box(588, 82, 5, 8.5, STUFF.red, (_, y, __, v) => 6.4 - v * 2 - (y % 4 === 0 ? 1.6 : 0), { ink: true, glows: true });
  for (const [x, w] of [[435, 16], [582, 15]]) p.fill([x, 96, x + 1, 94, x + w - 1, 94, x + w, 96, x + w - 1, 99.5, x + 1, 99.5], STUFF.chrome, (_, __, u, v) => (v < 0.3 ? 7 : v < 0.5 ? 5 : v < 0.65 ? 1.6 : 3.4) - u * 0.6, { ink: true });
  p.box(441, 90, 9, 3.5, STUFF.chrome, (x) => (x % 3 ? 1.4 : 5.6), { ink: true });
  // A bumper sticker, and a plate.
  p.box(566, 97, 15, 4, STUFF.cream, 5.4, { ink: true }).text('25¢', 573.5, 99, STUFF.red, 3, { font: 'tiny' });
  for (const x of [460, 564]) { p.oval(x, 97.5, 12, 11, STUFF.night, 0.6); wheel(p, x, 98.3, 10); }
  p.wear(470, 96, 110, 6, -1, 9, 41, 0.5);
}

const hole = [747, 24, 752, 20, 757, 25, 757, 32, 754, 37, 766, 39, 772, 46, 772, 52, 764, 50, 763, 62, 766, 80, 757, 80, 753, 66, 750, 80, 741, 80, 744, 62, 743, 51, 734, 55, 731, 49, 738, 40, 749, 37, 746, 31];
const CANVAS = ['#262a5e', '#353b78', '#465090', '#5a68a8', '#7484bc', '#92a2ce', '#b4c0e0', '#dce4f4'];
function screen(p: Paint): void {
  // Trusses hold it up from behind.
  for (const x of [688, 813]) {
    p.shadow(x + 4, 96, 14, 3, 2);
    p.box(x, 78, 8, 19, STUFF.steel, (_, __, u) => 4.4 - u * 3, { ink: true, edge: 0.8 });
    for (const y of [82, 92]) p.dot(x + 2, y, STUFF.steel, 6).dot(x + 5, y, STUFF.steel, 5);
  }
  for (const [a, b] of [[95, 83], [83, 95]]) p.line([696, a, 813, b], STUFF.steel, 0.4, 4).line([696, a - 0.3, 813, b - 0.3], STUFF.steel, 3.6, 2);
  p.box(664, 3, 177, 82, STUFF.purple, (_, __, u) => 2.2 - u * 0.8, { edge: 1.6, ink: true }).box(666, 5, 173, 78, STUFF.night, 1.4, { edge: -0.8 });
  p.box(671, 8, 163, 72.5, CANVAS, (x, y, u, v) => 4.6 - v * 1.9 - Math.abs(u - 0.4) * 0.8 + (x % 41 === 0 ? -1.2 : x % 41 === 1 ? 0.6 : 0) + (y % 48 === 0 ? -1 : 0)).wear(671, 8, 163, 72.5, -0.8, 34, 13, 0.55).wear(671, 8, 163, 72.5, 0.8, 27, 29, 0.35).fall(671, 8, 163, 6, -1.6);
  for (let i = 0; i < 30; i++) { const x = 672 + chance(i, 1, 71) * 160; p.fall(x, 8, 0.5 + chance(i, 2, 71) * 1.5, 14 + chance(i, 3, 71) * 50, -0.9, 0); }
  // Where he walked out.
  p.fill(hole.map((v, i) => v + (i % 2 ? (v < 50 ? -1.5 : 0) : v < 752 ? -1.5 : 1.5)), CANVAS, (x, y) => 6.4 + (chance(x >> 1, y >> 1, 3) - 0.5) * 2).fill(hole, STUFF.night, (_, __, ___, v) => 0.2 + v * 0.8);
  for (const pts of [[757, 26, 764, 18, 770, 20, 778, 14], [733, 54, 724, 60, 719, 59, 712, 64], [772, 48, 783, 42, 788, 45, 799, 41], [741, 79, 733, 75], [747, 24, 742, 16, 744, 11]]) p.line(pts, CANVAS, 1.2).line(pts.map((v) => v + 0.5), CANVAS, 6.4);
  // Flaps of canvas.
  p.fill([765, 39, 774, 45, 780, 41, 770, 36], CANVAS, (_, __, u) => 6.4 - u * 2.4, { edge: 1 }).fill([737, 40, 730, 48, 725, 43, 731, 38], CANVAS, (_, __, u) => 3.4 + u * 2, { edge: 1 }).fill([757, 25, 763, 29, 761, 34, 757, 32], CANVAS, 5.6, { edge: 1 }).fill([763, 62, 769, 66, 768, 74, 765, 78], CANVAS, 3, { edge: 1 });
  // Beams you can see through it.
  p.line([740, 50, 768, 44], STUFF.steel, 1.4, 2);
  grass(p, 690, 822, 97, 5, 15, NEAR, 2.8);
}

let star: Uint32Array | null = null;
/** The film: a tomb at sunset, in glorious two-color. */
function film(p: Paint, state: number): void {
  const [x, y, w, h] = [671, 8, 163, 72.5];
  const how = { glows: true };
  if (state === 4) { p.box(x, y, w, h, '#fffdf2', 6, how); return; }
  if (state === 3) {
    p.box(x, y, w, h, ['#0c0814', '#16101f', '#221828', '#322034'], (a, b) => 2 + cloud(a / 30, b / 20, 3) * 2, how);
    for (const [d, c] of [[5, '#e9d9b0'], [8, '#b84a3c']] as const) { p.box(x + d, y + d, w - d * 2, 1, c, 4, how).box(x + d, y + h - d, w - d * 2, 1, c, 4, how).box(x + d, y + d, 1, h - d * 2, c, 4, how).box(x + w - d, y + d, 1, h - d * 2 + 1, c, 4, how); }
    p.sign('theEnd', x + w / 2, y + h / 2, '#8c2a30', 3, { dx: 3, dy: 4, ...how }).sign('theEnd', x + w / 2, y + h / 2, STUFF.cream, (v) => 6.6 - v * 1.8, how);
    return;
  }
  const DUSK = ['#2c6a80', '#3f8a94', '#62a9a4', '#92c6ae', '#c8dcac', '#f6e2a2', '#fbc07a', '#f09858'];
  const SAND = ['#4a2030', '#7a3a38', '#a85a40', '#cc7e4c', '#e69e5c', '#f4bc74', '#fbd898', '#fff0c8'];
  p.box(x, y, w, h, DUSK, (a, b, _, v) => v * 10.2 + (cloud(a / 50, b / 4, 9) > 0.62 ? 0.9 : 0), how);
  p.oval(767, 33, 9, 9, ['#fbd48a', '#fff4cd', '#ffffff'], (_, __, ___, v) => 6 - v * 5, how);
  for (const [x1, x2, peak] of [[668, 730, 28], [782, 846, 22]]) {
    const m = (x1 + x2) / 2;
    p.fill([Math.max(x1, x), 60 - (Math.max(x1, x) - x1) * 1.03, m, peak, Math.min(x2, 834), x2 > 834 ? 46 : 60, Math.min(x2, 834), 60, Math.max(x1, x), 60], SAND, (a, b) => { const side = a / S > m + (b / S - peak) * 0.14; return (side ? 1.6 : 4.6) + (b % 5 === 0 ? -0.9 : 0) + ((a + (Math.floor(b / 5) % 2) * 5) % 10 === 0 ? -0.5 : 0); }, how);
  }
  p.box(x, 59, w, 21.5, SAND, (a, b, _, v) => 5.4 - v * 2.4 + (Math.sin(a / 21 + b * 0.9 + cloud(a / 30, b / 4, 2) * 5) > 0.7 ? -1.2 : 0), how);
  p.box(724, 57, 53, 14, SAND, (_, __, u) => 3.4 - u * 1.2, { ...how, ink: true }).fill([722, 53, 779, 53, 782, 57, 719, 57], SAND, 6, { ...how, ink: true, edge: 1 });
  for (let k = 729; k < 775; k += 8) p.box(k, 59, 4, 10, SAND, 4.6, { ...how, edge: 1 }).box(k + 1, 61, 2, 2, SAND, 1.4, how).box(k + 1, 65, 2, 1, SAND, 1.4, how);
  if (state === 2) {
    // The star himself, in front of his house.
    star ??= (() => { const f = new Figure(); const dots = new Uint32Array(SHEET.w * SHEET.h); f.draw(dots, GROWN.filmMummy.look, frame('wait', 6), 0.3, CALM, { tint: '#fff2d8', shade: '#c08a78', rim: '#fff0b8', from: 1 }); return dots; })();
    p.paste(star, SHEET.w, 751 - SHEET.x / S, 79.5 - SHEET.y / S, [x, y, w, h]);
  }
  // Scratches, and corners the lens never quite reached.
  for (const k of [688, 803]) for (let b = 0; b < h * S; b++) if (chance(b >> 3, k, 5) > 0.45) p.px(k * S + (b >> 5), y * S + b, '#fff8e0', 4, true);
}
/** Darker toward the corners; the film shines by itself, so it's woven in. */
const corners = (p: Paint) => p.box(671, 8, 163, 72.5, '#2c0c20', 2, { holes: (x, y) => { const d = Math.hypot((x / S - 752) / 86, (y / S - 44) / 40); return d < 1 || (d < 1.14 ? (x & 1) + (y & 1) > 0 : d < 1.28 ? ((x + y) & 1) === 1 : false); } });

const bar = (p: Paint, x: number, y: number) => void p.box(x, y, 6, 10, STUFF.lamp, (_, __, u) => 6 - Math.abs(u - 0.35) * 4, { ink: true }).box(x, y, 6, 2, STUFF.chrome, 5.4, { edge: 1 }).box(x, y + 8, 6, 2, STUFF.chrome, 5, { edge: 1 }).line([x + 3, y + 2.5, x + 2, y + 5, x + 3.5, y + 7.5], STUFF.red, 3);

export const lot: Art = {
  air: 'outdoors',
  light: { tint: '#c4c0ee', shade: '#8c86d8', rim: '#ffc888', from: -1, ground: 0.55 },
  lamps: [{ x: 120, y: 84, r: 76, color: '#ffb65c', power: 0.8 }, { x: 222, y: 60, r: 46, color: '#ffcf80', power: 0.5 }, { x: 172, y: 30, r: 90, color: '#ff4a78', power: 0.25 }],
  layers: [
    { depth: 0.25, paint: (p, w) => { sky(p, w, 94, { moon: [205, 20, 9.5] }); hills(p, w, 93, FAR, 26, 5, 16); } },
    { depth: 0.55, paint: (p, w) => { hills(p, w, 94, MID, 15, 9, 22); trees(p, w, 96, 24, MID, 21, { mid: 3.4 }); } },
    {
      depth: 1,
      paint: (p, w) => {
        p.air('#c0bcf0', '#8a84d4');
        trees(p, w, 94, 17, NEAR, 33, { mid: 3.2, pines: 0.6 });
        fence(p, 0, 36, 92);
        fence(p, 224, w, 92);
        gravel(p, w, 91);
        grass(p, 226, w, 93, 6, 5, NEAR, 3.2);
        // Ruts, and rows to park in, in lime that somebody walked through.
        rut(p, [0, 116, 90, 119, 220, 117, 420, 121, 610, 118, 820, 121, 960, 117], 4);
        rut(p, [0, 126, 150, 129, 380, 127, 640, 131, 960, 127], 5);
        for (let x = 240; x < 920; x += 72) p.fill([x + 25, 107, x + 27, 107, x + 14, 121, x - 2, 135, x - 6, 135, x + 10, 121], STUFF.tile, (_, __, ___, v) => 5 - v * 0.6, { holes: (a, b) => cloud(a / 6, b / 4, 88) + chance(a, b, 89) * 0.5 > 0.68 });
        // A puddle with the moon in it.
        p.oval(637, 128, 26, 4, STUFF.dirt, 1.2).oval(637, 128, 24.5, 3.2, ['#1a1c50', '#262a68', '#363c80', '#4c5498', '#6a74b2', '#949ed0', '#ccd2ee', '#ffffff'], (x, y, _, v) => 1.6 + v * 2.4 + (cloud(x / 16, y / 1.2, 5) > 0.6 ? 1.4 : 0)).oval(643, 127.6, 3.6, 1.1, '#fdf0cf', 6).line([630, 129.5, 650, 129.5], '#fdf0cf', 3);
        signpost(p, 3, 57, 'OUT', 98, -1);
        signpost(p, 904, 57, 'SWINGS', 98, 1);
        snackBar(p);
        convertible(p);
        speaker(p, 384, true);
        speaker(p, 416, false);
        wagon(p);
        screen(p);
        // Somebody's popcorn, and somebody's cup.
        p.shadow(871, 107, 8, 1.6, 1.6).fill([865, 101, 873, 99.5, 874, 106, 867, 107.5], STUFF.cream, (x) => (x % 5 < 2 ? 3 : 5.4), { ink: true });
        for (let i = 0; i < 20; i++) p.ball(875 + chance(i, 1, 9) * 13, 105 + chance(i, 2, 9) * 4, 0.9, 0.8, ['#6a3a2c', '#a8683c', '#d89c50', '#f0c470', '#fae09a', '#fff2c8', '#fffce8', '#ffffff'], {}, 4);
        p.lamp(752, 104, 110, '#7c90ff', 0.16, 0.25);
      },
    },
  ],
  objects: {
    deadSpeaker: (p) => void p.fill([386.5, 58.5, 397.5, 58.5, 393.5, 67, 390.5, 67], STUFF.cream, (_, __, u) => 6 - u * 2, { ink: true }).oval(392, 58.8, 5.5, 1.4, STUFF.cream, 2.6).oval(392, 64, 1.6, 1.6, STUFF.red, 4, { ink: true }),
    hood: (p) => {
      p.fill([443, 83, 470, 80, 471, 89, 446, 91], STUFF.night, 0.6, { ink: true });
      p.box(447, 81.5, 11, 7, STUFF.steel, (x) => 4 - (x % 4 === 0 ? 1.6 : 0), { edge: 1.3, ink: true }).box(459, 83, 9, 5, STUFF.steel, 2.6, { edge: 1, ink: true }).line([450, 82, 455, 79, 462, 82], STUFF.red, 4, 2, { soft: true }).line([457, 84, 463, 81, 468, 84], STUFF.gold, 3, 1, { soft: true }).oval(463, 82.5, 2.4, 1.4, STUFF.gold, 5, { ink: true }).box(449, 79.5, 3, 2, STUFF.red, 4).box(454, 79.5, 3, 2, STUFF.night, 2);
      p.line([452, 81, 456, 62], STUFF.chrome, 5, 2);
      p.fill([470, 80.5, 462, 58, 442, 55.5, 445, 60, 458, 63, 466.5, 81], STUFF.red, (_, __, u, v) => (v < 0.14 ? 6.4 : 2.4 + v * 1.4) - u * 0.4, { ink: true, edge: 1 });
    },
    frontDoor: (p) => {
      p.fill([473, 101, 473, 81, 482.5, 65, 511, 65, 511, 101], STUFF.night, 1, { ink: true });
      p.fill([497, 87, 499, 69, 502, 66.5, 509, 67, 510.5, 87], STUFF.wood, (x, _, u) => 5 - u * 2 + (x % 6 === 0 ? -1.5 : x % 6 === 1 ? 0.7 : 0), { soft: false, ink: true, edge: 1 }).fill([488, 99, 487, 89, 491, 85.5, 508, 85.5, 510, 99], STUFF.wood, (x, __, ___, v) => 5.6 - v * 3 + (x % 6 === 0 ? -1.2 : 0), { ink: true, edge: 1 });
      p.fill([473, 82, 486, 79, 485, 87, 475, 89], STUFF.purple, 2.6, { ink: true, edge: 1 }).box(477, 82, 3, 2, STUFF.lamp, 6, { glows: true }).box(474, 97, 36, 3, STUFF.steel, 2, { edge: 1 });
      p.fill([474, 102, 467, 106, 467, 85, 472, 66.5, 476, 65, 475, 82], STUFF.red, (_, __, u, v) => 3.4 + u * 1.4 - v * 0.8, { ink: true, edge: 1.2 }).fill([468.5, 82, 472.5, 68.5, 474, 68, 473.5, 80], STUFF.glass, 4);
    },
    horn: (p) => {
      const ring: number[] = [];
      for (let a = 0; a <= 24; a++) ring.push(480 + Math.cos((a / 24) * 6.2832) * 3.8 + Math.sin((a / 24) * 6.2832) * 1.6, 79 + Math.sin((a / 24) * 6.2832) * 7.2);
      p.line(ring, STUFF.cream, 0, 4).line(ring, STUFF.cream, (_, y) => 6.4 - (y / S - 72) * 0.24, 2).line([477.5, 74.5, 482.5, 83.5], STUFF.cream, 4, 2).oval(480, 79, 2, 2.4, STUFF.gold, 5.4, { ink: true });
    },
    trunk: (p) => {
      p.fill([553, 88, 553, 65, 586, 64, 592.5, 82, 592.5, 88], STUFF.night, 1, { ink: true }).box(554.5, 85, 37, 3.5, STUFF.purple, 2.6, { edge: 1, grain: rough(1, 2, 3) });
      p.line([588.5, 82, 588.5, 62], STUFF.chrome, 5, 2).fill([553, 65, 586, 64, 592, 55, 589, 52.5, 556, 56.5], STUFF.red, (_, __, u, v) => (v < 0.25 ? 6 : 3.4) - u * 0.6, { ink: true, edge: 1.2 }).fill([558, 62.5, 584, 61.5, 587, 57, 560, 59.5], STUFF.glass, glassy);
      p.box(556, 74, 12, 11, STUFF.wood, (_, y) => 4.4 - (y % 7 === 0 ? 2 : 0), { ink: true, edge: 1 }).box(584, 78, 6, 7, STUFF.teal, 4, { ink: true, edge: 1 });
    },
    ...Object.fromEntries((['pickles', 'sardines', 'marshmallows', 'licorice'] as Food[]).map((id) => [id, (p: Paint) => food(p, id, 576, 85)])),
    fuse: (p) => bar(p, 460.5, 77),
    headlight: (p) => void p.oval(463.5, 81, 6, 6, STUFF.chrome, (_, __, u, v) => 6.6 - (u + v) * 2, { ink: true }).oval(463.5, 81, 4.4, 4.4, STUFF.cream, (x, __, ___, v) => 6.6 - v * 2 - (x % 4 === 0 ? 1 : 0)),
    screen: (p, state) => { film(p, state); if (state < 3) corners(p); },
  },
  live: (l, t, on) => {
    // A sign that has nearly had enough.
    const tired = drift(t * 9, 4) > 0.72 && drift(t * 0.6, 8) > 0.1;
    l.put(tired ? 'snack dim' : 'snack', 119, 2, 106, 21, (p) => {
      if (!tired) p.sign('snackBar', 172, 12.5, ['#7a1440', '#a81e50'], 3, { fat: 1, glows: true });
      p.sign('snackBar', 172, 12.5, tired ? ['#4a1834', '#7a2444', '#a03452'] : ['#ff5a80', '#ff88a0', '#ffc4cc', '#fff4f0'], (_, x, y) => 3.4 + (((x + y) >> 1) % 3), { glows: true });
    });
    for (let i = 0; i < 26; i++) {
      const lit = (i + Math.floor(t * 4)) % 3 !== 0;
      for (const y of [3, 21.5]) l.box(121 + i * 4, y, 1, 1, lit ? '#ffe9a8' : '#6a4438').dot(121 + i * 4, y, lit ? '#ffffff' : '#9a6a50');
    }
    if (!tired) l.glow(172, 13, 64, '#ff4a78', 0.3, 0.55);
    // Moths, who can't leave the window alone.
    for (let i = 0; i < 5; i++) { const [x, y] = [100 + Math.sin(t * (2.1 + i * 0.7) + i * 2) * 12, 10 + Math.cos(t * (2.9 + i * 0.4) + i) * 7]; l.dot(x, y, '#fff0cc'); if (Math.floor(t * 20 + i) % 2) l.dot(x - 0.5, y - 0.5, '#c8a888').dot(x + 0.5, y - 0.5, '#c8a888'); }
    const { screen: state = 0 } = on;
    if (state) {
      const flicker = 0.8 + 0.2 * drift(t * 14, 2);
      const color = state === 4 ? '#ffffff' : state === 3 ? '#b8a078' : '#ffc888';
      l.glow(752, 44, 150, color, (state === 4 ? 0.7 : 0.24) * flicker, 0.7).glow(752, 110, 130, color, 0.34 * flicker, 0.22);
      // The beam comes over everybody's heads from the booth.
      for (let k = 0; k < 6; k++) { const [a, b] = [8 + k * 12, 8.6 + k * 0.4]; l.beam(108, b, 671, a, 671, a + 12.2, 108, b + 0.5, '#ffeec4', (0.06 + 0.07 * drift(t * 3 + k * 5, k)) * flicker); }
      if (state < 3) for (let i = 0; i < 6; i++) l.box(671 + chance(i, Math.floor(t * 12), 3) * 162, 8 + chance(i, Math.floor(t * 12), 4) * 71, 0.5, 0.5 + chance(i, Math.floor(t * 12), 5) * 1.5, i % 2 ? '#3a1c20' : '#fff4d8', 0.7);
    }
  },
};
