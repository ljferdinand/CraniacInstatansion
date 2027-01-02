/** The pier: 480 by 136. The planks are for standing on, and there is nothing under them any more. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { type Live, drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { BARN, BRASS, DRIFT, IRON, MUD, NAVY, OUT, PAPER, PITCH, ROPE, SEAGREEN, SHELL, WEED, WHITEWASH, clapboard, decking, fog, glitter, harborSky, moonOn, mudflats, notice, post, stranded, water, wayTo, weed } from './town.ts';

/** Where the mud, or the sea, is seen from the pier. */
const [HORIZON, DECK] = [62, 100];
export const MOON = [320, 31] as const;
const ROCK = ['#05091a', '#0a1226', '#111d34', '#1a2c44', '#264054', '#3a5866', '#5c7c7e', '#94aea0'];

/** The lighthouse, red and white, on the point. `s` is how big. */
export function lighthouse(p: Paint, x: number, foot: number, tall: number, lit = false): void {
  const w = tall * 0.12;
  const half = (y: number) => w * (1 + ((y - (foot - tall)) / tall) * 0.62);
  p.fill([x - half(foot - tall), foot - tall, x + half(foot - tall), foot - tall, x + half(foot), foot, x - half(foot), foot], WHITEWASH, (a, b) => 5.8 - ((a / S - x) / half(b / S) + 1) * 1.6, { ink: true });
  const band = tall / 5;
  for (const k of [0, 2, 4]) { const [a, b] = [foot - tall + k * band, foot - tall + (k + 1) * band]; p.fill([x - half(a), a, x + half(a), a, x + half(b), b, x - half(b), b], BARN, (c, d) => 6 - ((c / S - x) / half(d / S) + 1) * 1.9); }
  for (const k of [1.3, 3.2]) p.box(x - 1, foot - tall + k * band, 2, band * 0.5, STUFF.night, 1);
  const top = foot - tall;
  p.box(x - w * 1.7, top - 1.5, w * 3.4, 2, IRON, (_, __, u) => 5 - u * 2, { ink: true }).box(x - w, top - w * 1.9, w * 2, w * 1.9 - 1.5, lit ? STUFF.lamp : STUFF.glass, (a, _, u) => (lit ? 7 : 3.4 - u * 1.6) + (a % 5 === 0 ? -2.4 : 0), { glows: lit, ink: true });
  for (let k = -3; k <= 3; k++) p.box(x + k * w * 0.52, top - 4.5, 0.5, 3, IRON, 5);
  p.box(x - w * 1.7, top - 4.8, w * 3.4, 0.5, IRON, 6).fill([x - w * 1.4, top - w * 1.8, x - w * 0.5, top - w * 2.9, x + w * 0.5, top - w * 2.9, x + w * 1.4, top - w * 1.8], BARN, (_, __, u) => 5.4 - u * 3, { ink: true }).ball(x, top - w * 3.1, 1.2, 1.2, BRASS, { ink: true });
}
/** The point, which has been getting smaller. */
function headland(p: Paint): void {
  const top = (x: number) => HORIZON + 3 - 13 * Math.min(1, Math.max(0, (x - 368) / 46)) ** 0.7 - cloud(x / 9, 0, 4) * 4 + Math.max(0, (x - 462) / 8);
  const pts = [366, HORIZON + 5]; for (let x = 368; x <= 480; x++) pts.push(x, top(x)); pts.push(480, HORIZON + 9, 420, HORIZON + 8);
  p.fill(pts, ROCK, (x, y) => { const d = y / S - top(x / S); return 4.4 - d * 0.28 + (d < 1 ? 1.6 : 0) + (cloud(x / 8, y / 4, 6) - 0.5) * 3.4; }, { ink: true });
  lighthouse(p, 438, 52, 40);
}
/** The ferry, past the end of the pier, once there is something for it to float on. */
function ferry(p: Paint, x: number, y: number): void {
  const [W, H] = [WHITEWASH, NAVY];
  p.box(x + 56, y - 28, 11, 15, BARN, (_, __, u) => 5.4 - u * 2.6, { ink: true }).box(x + 56, y - 25, 11, 4, W, (_, __, u) => 6 - u * 2).box(x + 55, y - 29, 13, 2, PITCH, 2, { ink: true });
  p.box(x + 24, y - 15, 74, 16, PAPER, (_, __, u, v) => 5.8 - u - v * 0.6, { ink: true, edge: 1.2 }).box(x + 21, y - 16.5, 80, 2, W, 6, { ink: true });
  for (let i = 0; i < 7; i++) p.box(x + 29 + i * 9.6, y - 11, 5.6, 6, STUFF.lamp, (_, __, ___, v) => 6.4 - v, { glows: true, ink: true });
  p.fill([x, y, x + 124, y, x + 118, y + 20, x + 14, y + 20], H, (_, b, u) => 4 - u * 1.4 + (b % 7 === 0 ? -0.9 : 0), { ink: true }).fill([x, y, x + 124, y, x + 122, y + 7, x + 5, y + 7], W, (_, __, u) => 6 - u, { edge: 1 }).fill([x + 5, y + 7, x + 122, y + 7, x + 121, y + 9, x + 7, y + 9], BARN, 5);
  p.text('PERSEVERANCE', x + 40, y + 3.75, NAVY, 1).lamp(x + 62, y - 6, 60, '#ffc868', 0.5, 0.6, 1);
}

/** Everything standing on the pier. */
function furnish(p: Paint): void {
  p.air('#d4e2e2', '#7488bc');
  // A rail, with a gap where the ladder goes down.
  for (let x = 6; x < 480; x += 52) if (x < 284 || x > 336) { post(p, x, 82, 5, 21, DRIFT, 4); p.box(x - 0.5, 81, 6, 2, DRIFT, 6, { ink: true }); }
  for (const [a, b] of [[0, 286], [338, 480]]) { p.box(a, 86, b - a, 3.5, DRIFT, (x, _, __, v) => 5.4 - v * 2.6 + (cloud(x / 30, 1, 5) - 0.5) * 2, { ink: true }); p.line(Array.from({ length: Math.ceil((b - a) / 6.5) * 2 }, (_, i) => (i % 2 ? 93 + Math.abs(Math.sin(((i >> 1) * 6.5 - 6) / 52 * Math.PI)) * 3.4 : a + (i >> 1) * 6.5)), ROPE, (x) => (x % 3 ? 4 : 2), 2); }
  decking(p, 480, DECK, DRIFT, { seed: 3, mid: 4 });
  p.box(0, DECK - 1, 480, 1.5, PITCH, 1.4);
  // Salt, guano, and a coil of rope with nothing on the end of it.
  for (let i = 0; i < 46; i++) { const [x, y] = [chance(i, 1, 8) * 480, 104 + chance(i, 2, 8) * 30]; p.tone([x, y, x + 3 + chance(i, 3, 8) * 8, y, x + 2 + chance(i, 3, 8) * 7, y + 1, x + 1, y + 1], 1.1); }
  for (const [x, y] of [[352, 108], [356, 111], [346, 113], [366, 109]]) p.oval(x, y, 1.8, 0.7, SHELL, 5.6).dot(x + 0.5, y, STUFF.night, 3);

  // The town sign. It has been corrected before.
  p.shadow(70, 109, 48, 4, 2.4);
  for (const x of [37, 95]) post(p, x, 78, 4.5, 31, DRIFT, 4.4);
  p.box(29, 41, 78, 44, WHITEWASH, (_, __, u, v) => 5.2 - u * 0.8 - v * 0.8, { ink: true, edge: 1.4 }).box(31.5, 43.5, 73, 39, NAVY, 3, { edge: -1 }).box(32.5, 44.5, 71, 37, PAPER, (_, __, u, v) => 5.6 - u * 0.5 - v * 0.6, { grain: (x, y) => (cloud(x / 30, y / 1.6, 4) > 0.68 ? -0.9 : cloud(x / 12, y / 14, 9) > 0.74 ? -0.8 : 0) });
  p.sign('slack', 53, 51.5, NAVY, 1.4, { dx: 1, dy: 1 }).sign('slack', 53, 51.5, NAVY, 2.6).sign('harbor', 74, 61.5, NAVY, 1.4, { dx: 1, dy: 1 }).sign('harbor', 74, 61.5, NAVY, 2.6);
  p.box(37, 69.5, 62, 0.5, SEAGREEN, 4).box(37, 71, 62, 0.5, SEAGREEN, 4).text('POP. 212', 67, 76.5, BARN, 2.6, { font: 'big' });
  for (const x of [34, 101]) for (const y of [46, 79.5]) p.dot(x, y, IRON, 2).dot(x, y - 0.5, IRON, 6);
  // A gull has been here. It was Gerald.
  p.fill([88, 41, 93, 41, 92, 46, 91, 43, 89.6, 48, 89, 43], SHELL, 6);

  // The harbor bell, on a post as old as the harbor.
  p.shadow(130, 105, 8, 2, 2);
  post(p, 126, 21, 5, 84, PITCH, 4.6); p.box(125, 20, 31, 4.5, PITCH, (_, __, ___, v) => 6 - v * 3.4, { ink: true }).line([131, 35, 143, 25], PITCH, 1, 6).line([131, 35, 143, 25], PITCH, 4.6, 3);
  for (const y of [30, 46, 88]) p.box(125.5, y, 6, 1.5, IRON, 5, { ink: true });
  for (let k = 0; k < 6; k++) p.box(126, 94 + k * 1.5, 5, 0.5, ROPE, 4 - (k & 1));
  // A plaque with four things on it.
  notice(p, 116, 57, 24, 19, BRASS, 4.6); for (let y = 0; y < 4; y++) { p.dot(119, 61.5 + y * 3.4, BRASS, 0).dot(119.5, 61.5 + y * 3.4, BRASS, 0); p.box(121, 61.5 + y * 3.4, 15 - (y * 5) % 4, 0.5, BRASS, 0.6).box(121, 62 + y * 3.4, 15 - (y * 5) % 4, 0.5, BRASS, 6.4); }
  // Complaints go in here. They have not come out.
  p.shadow(164, 106, 9, 2.4, 2.2); post(p, 161, 76, 6, 30, DRIFT, 4.2);
  p.box(153, 57, 22, 23, BARN, (_, __, u, v) => 5.2 - u * 1.7 - v * 1, { ink: true, edge: 1.4 }).fill([151, 58, 154, 52.5, 174, 52.5, 177, 58], BARN, (_, __, u) => 5.8 - u * 1.8, { ink: true, edge: 1.2 }).box(156.5, 61.5, 15, 2.5, STUFF.night, 0.4, { edge: -0.6 }).box(156.5, 64, 15, 0.5, BARN, 6.6).text('OH?', 164.25, 72.5, PAPER, 6, { font: 'big' });
  p.box(160, 78, 8, 3, IRON, 5, { ink: true, edge: 1 }).dot(164, 79, STUFF.night, 0);

  booth(p);

  // The flagpole.
  p.shadow(272, 106, 8, 2, 2.2).box(266, 103, 12, 4, IRON, (_, __, u, v) => 5 - u * 1.6 - v, { ink: true, edge: 1.2 }).box(270, 0, 3, 104, WHITEWASH, (_, __, u) => 6.4 - u * 4, { ink: true }).line([274.5, 0, 274.5, 80], ROPE, (_, y) => (y % 3 ? 5 : 3), 1).box(273, 78, 3, 1, IRON, 5).box(273, 84, 3, 1, IRON, 5).line([274.5, 79, 276, 82, 274.5, 85], ROPE, 5);

  gate(p);

  // A piling, with a nest on it, and somebody's opinion of the nest.
  p.shadow(357, 107, 14, 2.6, 2.4);
  p.box(348, 66, 18, 42, PITCH, (_, __, u) => 5 - Math.abs(u - 0.3) * 4.4, { ink: true, grain: (x, y) => (cloud(x / 1.8, y / 30, 8) > 0.62 ? -1 : cloud(x / 1.8, y / 30, 8) < 0.28 ? 0.7 : 0) });
  for (const y of [74, 90]) p.box(347.5, y, 19, 2.5, IRON, (_, __, u, v) => 5.4 - Math.abs(u - 0.3) * 4 - v, { ink: true });
  weed(p, 357, 92, 14, 14, 4); for (let k = 0; k < 9; k++) p.line([350 + k * 1.8, 67, 350 + k * 1.8 + (k % 3) * 0.3, 70 + ((k * 7) % 5) * 2], SHELL, 5 - (k % 2), 1);
  for (let k = 0; k < 130; k++) { const a = chance(k, 1, 5) * 6.28; const r = 6 + chance(k, 2, 5) * 8; const [x, y] = [357 + Math.cos(a) * r * 1.02, 63.6 + Math.sin(a) * 2.8]; const q = (chance(k, 3, 5) - 0.5) * 1.2; p.line([x - 3, y - q, x + 3, y + q], [PITCH, ROPE, DRIFT, ROPE][k % 4], 2.6 + chance(k, 4, 5) * 4, 1); }
  p.oval(357, 62, 8, 1.4, STUFF.night, 1.4); p.line([344, 62, 340, 59.6], ROPE, 5).line([369, 63, 374, 61], ROPE, 5).line([366, 61, 371, 57.6], DRIFT, 6);

  lobsterPot(p);
  wayTo(p, 431, 74, 'LIGHT', 107, 1);
  wayTo(p, 8, 86, 'TOWN', 111, -1);
  p.lamp(220, 54, 62, '#ffbe5c', 0.85, 1, 1.7).lamp(220, 112, 66, '#ffb050', 0.75, 0.32, 1.9).lamp(MOON[0], 118, 150, '#bfe8d8', 0.3, 0.3, 1.2);
}

/** The ticket booth: FERRY, in better days. */
function booth(p: Paint): void {
  p.shadow(224, 107, 50, 4, 2.6);
  clapboard(p, 184, 26, 72, 80, SEAGREEN, { mid: 4.1, row: 9, peel: 0.9, seed: 21 });
  p.tone([248, 26, 256, 26, 256, 106, 248, 106], -0.9);
  for (const x of [183, 253.5]) p.box(x, 26, 3.5, 80, WHITEWASH, (_, __, u) => 5.4 - u * 1.8, { ink: true });
  p.fill([176, 25, 184, 14, 256, 14, 264, 25], BARN, (_x, _y, u, v) => 5 - u * 1.6 - v * 0.4, { ink: true, edge: 1.3, grain: (x, y) => { const r = Math.floor(y / 6); const at = x + (r & 1) * 5; return (y % 6 === 0 ? -1.6 : y % 6 === 1 ? 0.6 : 0) + (at % 10 === 0 ? -1.1 : 0) + (chance(Math.floor(at / 10), r, 9) - 0.5) * 1.5; } }).box(175, 24.5, 90, 2, WHITEWASH, (_, __, u) => 5.6 - u * 1.4, { ink: true }).fall(184, 27, 72, 5, -1.6);
  p.box(200, 27.5, 41, 8.5, NAVY, 2.4, { ink: true, edge: 1 }).sign('ferry', 220.5, 31.75, PAPER, (v) => 6.6 - v * 1.6);
  // The window, and the light nobody has the heart to turn out.
  p.box(194, 35.5, 53, 37, WHITEWASH, (_, __, u, v) => 5.2 - u - v * 0.4, { ink: true, edge: 1.3 }).box(197, 38, 47, 32.5, STUFF.lamp, (_, __, u, v) => 5.2 - Math.hypot((u - 0.5) * 1.2, v - 0.1) * 3.2, { glows: true, ink: true });
  // Inside: a shelf, a clock that says soon, and the timetable.
  p.box(200, 42, 11, 10, PAPER, 4.6, { ink: true }); for (let k = 0; k < 3; k++) p.box(201.5, 44 + k * 2.4, 8 - k, 0.5, STUFF.wood, 2);
  p.oval(236, 46, 4.6, 4.6, PAPER, 6, { ink: true, edge: 1 }).line([236, 46, 236, 42.8], STUFF.night, 0).line([236, 46, 238, 47.4], STUFF.night, 0);
  p.box(191, 70, 59, 3.5, STUFF.wood, (_, __, u, v) => 6 - v * 3 - u * 0.5, { ink: true, edge: 1 }).fall(194, 74, 53, 3.5, -1.6);
  p.fill([242, 70, 243, 66.5, 245, 65.6, 247, 66.5, 248, 70], BRASS, (_, __, u) => 6 - u * 3, { ink: true }).dot(245, 65, BRASS, 7);
  notice(p, 200, 78, 41, 20, PAPER, 5.4); p.text('NEXT', 220.75, 83.5, NAVY, 1, { font: 'big' }).text('SOON', 220.75, 92.5, BARN, 3, { font: 'big' });
  // A hook.
  p.box(246, 42.5, 4, 2, IRON, 4, { ink: true }).line([248, 44, 248, 47, 250, 48, 251.4, 46], BRASS, 0, 4).line([248, 44, 248, 47, 250, 48, 251.4, 46], BRASS, 6, 2);
  p.box(182, 103, 76, 4, PITCH, (_, __, ___, v) => 4 - v * 2, { ink: true });
}
/** Down the ladder, once somebody unlocks it. */
function gate(p: Paint): void {
  p.shadow(312, 105, 28, 3, 2.2);
  for (const x of [286, 335]) post(p, x, 64, 5, 41, DRIFT, 4.6);
  p.box(291, 68, 44, 34, MUD, (x, y, _, v) => 2.6 - v * 1.6 + (cloud(x / 12, y / 2, 4) - 0.5) * 1.5);
  for (const y of [67, 99]) p.box(291, y, 44, 3, IRON, (_, __, ___, v) => 6 - v * 3, { ink: true });
  for (let x = 293; x < 334; x += 5.2) p.box(x, 64, 2, 36, IRON, (_, __, u) => 6 - u * 3, { ink: true }).fill([x - 0.5, 65, x + 1, 61, x + 2.5, 65], IRON, 5, { ink: true });
  notice(p, 296, 74, 34, 19, PAPER, 5.4); p.text('WET', 313.5, 79.5, BARN, 3, { font: 'big' }).text('MUD', 313.5, 88, BARN, 3, { font: 'big' });
  p.line([332, 81, 332, 78.6, 335.6, 78.6, 335.6, 81], IRON, 6, 2).box(330.5, 81, 7, 7, BRASS, (_, __, u, v) => 5.8 - u * 1.6 - v, { ink: true, edge: 1.3 }).box(333.5, 83.5, 1, 2.5, STUFF.night, 0);
}
function lobsterPot(p: Paint): void {
  p.shadow(400, 107, 26, 3, 2.4);
  const hoop = [378, 106, 378, 92, 381, 86, 387, 83, 410, 83, 416, 86, 419, 92, 419, 106];
  p.fill(hoop, STUFF.night, 1.2, { ink: true });
  p.fill(hoop, ROPE, (x, y) => 4.2 - (y / S - 84) / 9 + ((x + y) % 8 === 0 ? 0.6 : 0), { holes: (x, y) => (x + y) % 8 !== 0 && (x - y + 8000) % 8 !== 0 });
  for (const x of [378, 397, 416]) p.line([x, 106, x, 91, x + (x < 390 ? 3 : x > 400 ? -3 : 0), 85.5, x + (x < 390 ? 9 : x > 400 ? -7 : 0), 83], DRIFT, 0, 6).line([x, 106, x, 91, x + (x < 390 ? 3 : x > 400 ? -3 : 0), 85.5, x + (x < 390 ? 9 : x > 400 ? -7 : 0), 83], DRIFT, 5, 3);
  for (const [y, a, b] of [[83, 386, 411], [94, 378, 418], [104.5, 376, 421]]) p.box(a, y - 1, b - a, 2.5, DRIFT, (x, _, __, v) => 6 - v * 3 - (cloud(x / 9, 1, 2) > 0.6 ? 1 : 0), { ink: true });
  // A line, a buoy, and a great deal of knot.
  p.line([404, 82, 412, 72, 420, 84, 424, 98, 420, 108, 408, 111, 400, 109], ROPE, 1, 4, { soft: true }).line([404, 82, 412, 72, 420, 84, 424, 98, 420, 108, 408, 111, 400, 109], ROPE, (x, y) => ((x + y) % 4 < 2 ? 6 : 4), 2, { soft: true });
  p.fill([382, 77, 386, 71, 392, 71, 395, 77, 392, 84, 385, 84], BARN, (_, __, u, v) => 5.8 - u * 2.2 - v, { ink: true, soft: true }).fill([382.4, 76, 394.6, 76, 394.6, 79, 382.6, 79], SHELL, (_, __, u) => 6 - u * 2).line([388.5, 71, 389.5, 67], PITCH, 5, 3);
  weed(p, 408, 95, 7, 9, 6, 1, WEED);
}

const pierSky = (p: Paint, w: number) => harborSky(p, w, HORIZON + 6, { stars: 1.2, moon: null, fog: 1 });
/** All of it, over whatever the sea is doing. */
const over = (p: Paint, level: number): void => {
  if (level < DECK - HORIZON) mudflats(p, 480, HORIZON + 1, DECK, { moon: MOON[0], seed: 3 });
  if (level) water(p, 480, HORIZON, HORIZON + level, { moon: MOON[0], end: DECK });
  headland(p);
  if (level >= DECK - HORIZON) ferry(p, 348, 78);
  else {
    p.air('#a8bcd0', '#5a70a8');
    stranded(p, 192, 68, 0.34, BARN); stranded(p, 268, 71, 0.42, STUFF.teal, -1); stranded(p, 384, 72, 0.44, SEAGREEN);
    if (level < 18) { stranded(p, 20, 80, 0.8, BARN, -1); stranded(p, 292, 79, 0.9, NAVY); for (const [x, y] of [[112, 78], [262, 92], [342, 84], [470, 80]]) p.line([x, y - 9, x + 1, y], PITCH, 3, 2).fill([x - 3.4, y + 1, x - 2, y - 3, x, y - 4, x + 2, y - 3, x + 3.4, y + 1], BARN, (_, __, u) => 5 - u * 2.4, { ink: true }); }
  }
};

/** It rings for anybody, and turns a little when nobody is ringing it. */
function bell(l: Live, t: number): void {
  const n = Math.round(Math.sin(t * 1.1) * 1.4);
  l.put(`lt bell ${n}`, 128, 22, 32, 64, (p) => {
    p.air('#d4e2e2', '#7488bc');
    const at = (a: number, b: number) => [142 + a + (b * n) / 26, 26 + b];
    const pts = (q: number[]) => q.flatMap((_, i) => (i % 2 ? [] : at(q[i], q[i + 1])));
    p.line([142, 23, ...at(0, 1)], IRON, 5, 3).line(pts([0, 18, 0.5, 34, 0, 52]), ROPE, 1, 4).line(pts([0, 18, 0.5, 34, 0, 52]), ROPE, (_, y) => (y % 4 < 2 ? 6 : 4), 2);
    p.ball(at(0, 17.6)[0], at(0, 17.6)[1], 2.2, 2.2, IRON, { ink: true });
    p.fill(pts([-2.4, 0, 2.4, 0, 5.6, 2.4, 6.8, 7, 7.6, 12, 10, 16, -10, 16, -7.6, 12, -6.8, 7, -5.6, 2.4]), BRASS, (_, __, u, v) => 5.8 - Math.abs(u - 0.3) * 4.6 + (v > 0.84 ? 1 : 0), { ink: true, edge: 1 }).line(pts([-7.4, 11, 7.4, 11]), BRASS, 2.4).line(pts([-6.4, 4.4, 6.4, 4.4]), BRASS, 2.6).line(pts([-3.6, 3, -4.4, 10]), BRASS, 7, 2);
    p.fill(pts([-1.6, 50, 1.6, 50, 2.4, 57, -2.4, 57]), BARN, (_, __, u) => 6 - u * 2.6, { ink: true });
  });
}
function flag(l: Live, t: number): void {
  const n = Math.floor(t * 7) % 6;
  l.put(`lt flag ${n}`, 272, 1, 40, 24, (p) => {
    const wave = (u: number) => Math.sin(u * 5.4 - (n / 6) * 6.2832) * 2.4 * u;
    const cloth = (v0: number, v1: number, c: Stuff, u0 = 0, u1 = 1) => { const a: number[] = []; const b: number[] = []; for (let k = 0; k <= 10; k++) { const u = u0 + ((u1 - u0) * k) / 10; a.push(274 + u * 33, 3 + v0 * 18 + wave(u)); b.unshift(274 + u * 33, 3 + v1 * 18 + wave(u)); } p.fill(a.concat(b), c, (x) => 5 + Math.cos(((x / S - 274) / 33) * 5.4 - (n / 6) * 6.2832) * 1.4, { ink: v0 === 0 && v1 === 1 }); };
    // Yellow over blue, which means what it looks like it means.
    cloth(0, 1, NAVY); cloth(0, 0.5, BRASS); cloth(0.24, 0.76, SHELL, 0.34, 0.66); cloth(0.36, 0.64, BARN, 0.43, 0.57);
  });
}

export const pier: Art = {
  air: 'pier', light: OUT,
  lamps: [{ x: 220, y: 60, r: 76, color: '#ffbe5c', power: 0.5 }],
  layers: [
    { depth: 0.5, paint: pierSky },
    { depth: 1, paint: (p) => { moonOn(p, MOON[0], MOON[1], 14); over(p, 0); furnish(p); } },
  ],
  objects: {
    tide: (p, state) => { over(p, [0, 9, 21, DECK - HORIZON][state]); furnish(p); },
    spareHat: (p) => {
      p.shadow(251, 55, 9, 3, 1.4).fill([243, 50, 245, 45, 248, 42.6, 256, 42.6, 259, 45, 261, 50], WHITEWASH, (_, __, u, v) => 6.6 - u * 1.8 - v, { ink: true, edge: 1 }).fill([243.5, 50, 260.5, 50, 260, 53.5, 244, 53.5], NAVY, (_, __, u) => 3.8 - u, { ink: true }).fill([243, 53.5, 258, 53.5, 256, 56.4, 249, 57.4, 244, 56.4], STUFF.night, (_, __, u, v) => 5 - v * 2.4 - u, { ink: true, edge: 1.2 }).oval(251.5, 51, 2, 2, BRASS, 5.6, { ink: true, edge: 1 });
    },
    flagpole: (p) => void p.dot(274.5, 2, ROPE, 6),
    harborGate: (p) => {
      p.box(291, 64, 44, 40, MUD, (x, y, _, v) => 3.4 - v * 2.4 + (cloud(x / 14, y / 2, 6) - 0.5) * 2, { edge: -1 });
      for (const x of [300, 322]) p.box(x, 60, 3, 43, IRON, (_, __, u) => 6.4 - u * 3, { ink: true });
      for (let y = 65; y < 102; y += 6.4) p.box(302, y, 21, 2.5, IRON, (_, __, ___, v) => 6 - v * 3, { ink: true });
      for (const x of [286, 335]) post(p, x, 64, 5, 41, DRIFT, 4.6);
      // Standing open, and none too pleased about it.
      p.fill([334, 62, 344, 58, 344, 106, 334, 102], IRON, 3.6, { ink: true, edge: 1.2, holes: (x, y) => x % 5 > 2 && y > 132 && y < 204 });
      p.fall(291, 64, 44, 5, -1.6);
    },
  },
  live: (l, t, on) => {
    l.glow(MOON[0], MOON[1], 52, '#a8d8c8', 0.34 + 0.04 * drift(t, 2));
    const sea = on.tide ?? 0;
    glitter(l, t, 0, 480, HORIZON + 2, sea ? HORIZON + [0, 9, 21, 24][sea] : 84, sea ? 60 : 26, MOON[0]);
    bell(l, t);
    if (on.flagpole) flag(l, t);
    l.glow(220, 50, 34, '#ffc868', 0.14 + 0.05 * drift(t * 3, 4));
    fog(l, t, 480, 58, 16, 0.24, 'pier');
  },
  over: (l, t) => fog(l, t + 40, 480, 112, 26, 0.12, 'deck'),
};
