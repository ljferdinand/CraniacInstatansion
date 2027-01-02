/** The scriptorium: 320 by 136. Where the skies are written down, a loom with one dark cloth on it, and a small silver bowl nobody should warm. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { type Arch, CRYSTAL, FLAG, INDOORS, INK, LEAD, OAK, PALE, PANES, SILK, SILVER, STONE, VELLUM, VELVET, archway, around, flags, flicker, moonOn, motes, opening, passage, reflect, sconce, wall } from './stone.ts';
import { waiting } from './things.ts';

const DOOR: Arch = { x: 28, base: 104, half: 14, spring: 62, rise: 21 };
const WINDOW: Arch = { x: 84, base: 58, half: 13, spring: 30, rise: 17 };
const PAINT = ['#3c0c1c', '#701824', '#a82c30', '#d44c40', '#f07c60', '#fcb490'];
const COVERS: readonly Stuff[] = [STUFF.red, SILK, STUFF.gold, VELVET, STUFF.teal, OAK, ['#1a2416', '#2c4022', '#46602e', '#6a843c', '#96a850', '#c8cc78', '#f0eeb0'], PALE];

/** A shelf of them, no two the same height, with what's been left on top. */
function shelf(p: Paint, x: number, y: number, w: number, tall: number, seed: number): void {
  for (let a = 0, i = 0; a < w - 2; i++) {
    const r = (k: number) => chance(i, k, seed);
    if (r(1) > 0.9 && a < w - 10) { for (let k = 0; k < 3; k++) p.box(x + a + 0.5, y - 2.5 - k * 2.5, 9 - k, 2.5, COVERS[Math.floor(r(5 + k) * 8)], (_, __, u, v) => 5 - u * 1.4 - v * 1.8, { ink: true }); a += 10.5; continue; }
    if (r(1) < 0.1 && a < w - 9) { for (let k = 0; k < 3; k++) p.ball(x + a + 2 + k * 2.6, y - 1.7 - (k === 1 ? 2.6 : 0), 1.7, 1.7, VELLUM, { ink: true }, 4).dot(x + a + 2 + k * 2.6, y - 1.8 - (k === 1 ? 2.6 : 0), INK, 1); a += 8.5; continue; }
    const wide = 2 + Math.round(r(2) * 5) / 2;
    const h = tall * (0.66 + r(3) * 0.3);
    const c = COVERS[Math.floor(r(4) * 8)];
    const lean = r(6) > 0.9 ? 1.6 : 0;
    p.fill([x + a + lean, y - h, x + a + wide + lean, y - h, x + a + wide, y, x + a, y], c, (_, __, u) => 4.6 - u * 2.2 + (u < 0.3 ? 0.6 : 0), { ink: true }); for (const k of [0.16, 0.24, 0.8]) if (r(7) > 0.35) p.box(x + a + lean * (1 - k) + 0.25, y - h * (1 - k), wide - 0.5, 0.5, STUFF.gold, 4.6 + r(8)); a += wide + 0.5 + lean;
  }
}
function books(p: Paint): void {
  p.fall(184, 18, 6, 86, -1.8, 0, true).shadow(150, 105, 42, 3, 2.6);
  const g = (x: number, y: number) => (cloud(x / 1.8, y / 26, 7) - 0.5) * 2;
  p.box(112, 18, 72, 87, OAK, (_, __, u) => 5 - u * 1.6, { ink: true, edge: 1, grain: g }).box(117, 24, 62, 77, INK, (_, __, ___, v) => 1.4 - v * 0.6);
  p.fill([109, 18, 111, 13, 185, 13, 187, 18], OAK, (_, __, u, v) => 6.2 - u * 1.6 - v * 1.8, { ink: true, edge: 1 }); for (let i = 0; i < 12; i++) p.fill([113 + i * 6, 17, 116 + i * 6, 13.6, 119 + i * 6, 17], OAK, 3); p.fill([136, 13, 140, 7, 148, 4.6, 156, 7, 160, 13], OAK, (_, __, u, v) => 5.6 - u * 1.4 - v, { ink: true, edge: 1 }).oval(148, 9.4, 3, 2.6, STUFF.gold, 5.4, { ink: true }); for (let k = 0; k < 7; k++) { const q = (k / 7) * 6.2832 - 1.57; p.dot(147.75 + Math.cos(q) * 1.8, 9 + Math.sin(q) * 1.5, INK, 1); }
  for (const [i, y] of [39, 54, 69, 84, 100].entries()) { p.fall(117, y - 15, 62, 4, -2, 0); if (i !== 3) shelf(p, 118, y, 60, 13.4, i + 3); p.box(116, y, 64, 2.4, OAK, (_, __, u, v) => 6 - v * 2.8 - u * 1.2, { ink: true }); }
  // One sky, left open on its stand, with a flower pressed in it.
  shelf(p, 118, 84, 14, 13, 21); shelf(p, 166, 84, 12, 13, 23);
  p.fill([133, 84, 134, 71, 148.5, 72.4, 163, 71, 164, 84, 148.5, 85], SILK, (_x, _y, u, v) => 2.6 + (1 - Math.abs(u - 0.5) * 2) * 0.8 - v * 0.4, { ink: true, edge: 1 }).box(148, 72, 0.5, 12.5, INK, 1); const stars = [[137, 75], [141, 79], [144, 74.6], [146, 80.4], [139, 82], [152, 78], [155, 74], [159, 76.4], [160, 81], [156, 82]]; for (let i = 1; i < stars.length; i++) if (i !== 5) p.line([...stars[i - 1], ...stars[i]], SILVER, 3, 1); for (const [x, y] of stars) p.dot(x, y, STUFF.lamp, 7, true).dot(x + 0.5, y, STUFF.lamp, 4, true); p.fill([150, 80, 151.4, 77.6, 153, 80, 151.4, 82.4], PANES[4], 4.4);
}
function loom(p: Paint): void {
  p.shadow(222, 106, 26, 3, 2.6);
  const g = (x: number, y: number) => (cloud(x / 1.8, y / 24, 3) - 0.5) * 1.8;
  for (const x of [201, 235]) { p.fill([x - 4, 106, x - 2, 101, x + 6, 101, x + 8, 106], OAK, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1 }).box(x, 24, 4, 78, OAK, (_, __, u) => 6 - u * 2.6, { ink: true, grain: g }).ball(x + 2, 22, 3, 3.4, OAK, { ink: true }, 4.8); }
  // The warp, and the cloth so far: night, and a first edge of something lighter.
  p.box(206, 32, 28, 64, INK, 0.8, { holes: (x) => x % 3 === 0 }); for (let x = 206; x < 234; x += 1.5) p.box(x, 33, 0.5, 36, VELLUM, 4 + (x % 3 ? 1 : 0));
  const edge = (x: number) => 66 + Math.sin(x / 13) * 1.2;
  p.box(205, 62, 30, 32, SILK, (x, y, u, v) => 2.8 - u * 0.6 + ((x + y) % 4 === 0 ? 0.9 : (x & 1) ? -0.3 : 0) + (chance(x, y, 9) > 0.985 ? 5 : 0) - v * 0.5, { holes: (x, y) => y / S < edge(x) }); p.box(205, 62, 30, 9, ['#3a2a70', '#6c4490', '#a8689c', '#dc9c98', '#f8cc9c', '#fff0c8'], (x, y) => 5.4 - (y / S - edge(x)) * 1 + ((x + y) % 4 === 0 ? 0.7 : 0), { holes: (x, y) => y / S < edge(x) || y / S > edge(x) + 4.4 });
  p.fill([212, 78, 216, 74, 222, 75, 225, 79, 221, 82, 215, 82], SILK, (x, y) => 5 + ((x + y) % 4 === 0 ? 1 : 0), { soft: true, holes: (x, y) => Math.hypot(x / S - 221, y / S - 76.4) < 4 });
  for (const [y, h] of [[28, 5], [93, 6]]) p.box(199, y, 42, h, OAK, (_, __, u, v) => 6 - v * 3.4 - u, { ink: true, edge: 0.8 }); for (const y of [44, 54]) { p.box(203, y, 34, 2.4, OAK, (_, __, u, v) => 6 - v * 2 - u, { ink: true }); for (let x = 205; x < 236; x += 2) p.box(x, y + 2.4, 0.5, 3, LEAD, 5); }
  p.box(204, 61, 32, 2, OAK, 4.6, { ink: true }); p.fill([224, 62, 229, 59.6, 236, 61, 230, 63.6], STUFF.gold, (_, __, u, v) => 6 - v * 2 - u, { ink: true, edge: 1 }); for (const d of [0, 1, 2]) p.ball(207 + d * 3.4, 103.4, 1.9, 1.8, [SILK, VELVET, STUFF.gold][d], { ink: true }, 4.4);
}
/** What lives in it: jars of things that used to be true. */
const jars = (p: Paint, y: number, list: readonly number[], x0: number): void => { for (const [i, c] of list.entries()) { const x = x0 + i * 8.4; p.fill([x - 2.8, y - 5.6, x - 1.6, y - 7, x + 1.6, y - 7, x + 2.8, y - 5.6, x + 2.8, y, x - 2.8, y], PANES[c], (_, __, u, v) => 2.4 + Math.abs(u - 0.6) * 3.4 + v * 1.6, { ink: true, glows: true }).box(x - 1.8, y - 8.6, 3.6, 1.8, OAK, 5, { ink: true }).box(x - 2, y - 5, 0.5, 3.6, PANES[0], 7, { glows: true }); } };
function cabinet(p: Paint, open: boolean): void {
  const g = (x: number, y: number) => (cloud(x / 1.8, y / 22, 5) - 0.5) * 1.8;
  if (!open) p.fall(304, 48, 6, 56, -1.8, 0, true).shadow(282, 105, 30, 3, 2.6);
  if (!open) p.fill([253, 49, 256, 45, 304, 45, 307, 49], OAK, (_, __, u, v) => 6.2 - u * 1.4 - v * 1.6, { ink: true, edge: 1 });
  p.box(256, 49, 48, 55, OAK, (_, __, u) => 5.4 - u * 1.6, { ink: true, edge: 1, grain: g });
  if (open) {
    p.box(260, 52, 40, 48, INK, (_, __, _u, v) => 1.6 - v * 0.6); for (const y of [72, 86]) p.fall(260, y, 40, 4, -1, 0); for (const y of [70, 84, 98]) p.box(259, y, 42, 2.2, OAK, (_, __, u, v) => 6.2 - v * 2.6 - u * 1.2, { ink: true }); jars(p, 84, [1, 6, 2, 4], 267); jars(p, 98, [3, 5, 0, 1], 267); p.ball(294, 66.6, 2.6, 2.8, PANES[6], { ink: true, glows: true }, 4);
    // The doors, folded back, and a slice of the room in each.
    for (const [x1, x2] of [[256, 249], [304, 311]]) p.fill([x1, 50, x2, 53.4, x2, 107, x1, 103], OAK, (_, __, u) => 4.8 - u * 1.6, { ink: true, edge: 1, grain: g }).fill([x1 + (x2 - x1) * 0.2, 54, x1 + (x2 - x1) * 0.84, 56.4, x1 + (x2 - x1) * 0.84, 101, x1 + (x2 - x1) * 0.2, 98.4], SILVER, (x, y, _, v) => 3 + v + ((x * 3 + y) % 40 < 7 ? 1.6 : 0), { ink: true, glows: true });
  } else for (const x of [258.5, 281]) {
    p.box(x, 52, 20.5, 49, OAK, (_, __, u, v) => 5.8 - u * 1.4 - v * 0.6, { ink: true, edge: 1, grain: g });
    // You, more or less.
    p.box(x + 2.5, 55, 15.5, 43, SILVER, (q, r, _u, v) => 1.6 + v * 1.4 + ((q + r) % 46 < 7 ? 2.4 : (q + r) % 46 < 10 ? 1.2 : 0) + (cloud(q / 6, r / 16, 5) - 0.5) * 1.4, { ink: true, glows: true }).box(x + 2.5, 91, 15.5, 7, FLAG, (q, r) => 3 + (cloud(q / 5, r / 2, 2) - 0.5) * 2, { glows: true }); p.line([x + 10.2, 55, x + 10.2, 98], OAK, 3.4, 1).line([x + 2.5, 76, x + 18, 76], OAK, 3.4, 1); p.ball(x < 270 ? x + 19 : x + 1.6, 78, 1.2, 1.6, STUFF.gold, { ink: true }, 5);
  }
  if (!open) { p.box(254, 102, 52, 3.4, OAK, (_, __, u) => 5.6 - u * 1.8, { ink: true, edge: 1 }); for (const x of [268, 292]) p.fill([x - 5, 45, x - 4, 41, x + 4, 41, x + 5, 45], VELLUM, (_, __, u) => 5.6 - u * 2, { ink: true }); p.ball(280, 41.4, 4, 4, ['#16304c', '#245070', '#3c7c8c', '#6caa94', '#b0d4a0', '#f0f4c8'], { ink: true, grain: (x, y) => (cloud(x / 3, y / 3, 4) > 0.55 ? 1.4 : -0.4) }, 2.6).line([275, 43, 277, 36.6, 283, 37, 285, 42], STUFF.gold, 5, 1, { soft: true }); }
}
/** The Cinder Bowl. It's small, and very well made, and there is a red ring on the floor. */
function bowl(p: Paint): void {
  const ring: number[] = []; for (let i = 0; i <= 60; i++) { const q = (i / 60) * 6.2832; ring.push(73 + Math.cos(q) * 35, 109 + Math.sin(q) * 7.6); }
  p.line(ring, PAINT, (x, y) => 3 + (cloud(x / 5, y / 2, 4) - 0.5) * 2.6, 4);
  p.shadow(73, 106, 17, 3, 2.8);
  for (const [a, b] of [[-10, 105], [10, 105], [0, 107]]) p.line([72 + a * 0.6, 88, 72 + a * 0.5, 94, 72 + a * 0.9, 100, 72 + a * 1.1, b], LEAD, 0, 6, { soft: true }).line([72 + a * 0.6, 88, 72 + a * 0.5, 94, 72 + a * 0.9, 100, 72 + a * 1.1, b], LEAD, a > 0 ? 3.6 : 5.4, 4, { soft: true }); p.ball(72, 97, 2, 2, LEAD, { ink: true }, 4.4);
  p.fill([57, 79, 59, 85, 65, 89.4, 79, 89.4, 85, 85, 87, 79], SILVER, (_, y, u, v) => 5.8 - Math.abs(u - 0.28) * 4.4 - v * 0.9 + (y === 166 ? -1.6 : 0), { ink: true, edge: 1 }); for (let i = 0; i < 7; i++) p.dot(60 + i * 3.9, 82, PANES[i], 5).dot(60.5 + i * 3.9, 82, PANES[i], 3.4);
  p.oval(72, 79, 16, 2.6, SILVER, (_, __, u) => 6.4 - u * 2.4, { ink: true, edge: 1 }).fill([58, 78, 61, 73.6, 67, 71, 77, 71, 83, 73.6, 86, 78], SILVER, (_, __, u, v) => 6 - Math.abs(u - 0.3) * 4 - v * 0.6, { ink: true, edge: 1, soft: false }).ball(72, 69.6, 1.8, 1.7, SILVER, { ink: true }, 5);
  p.box(70, 77, 4, 5, PAINT, (_, __, u, v) => 4 - u - v, { ink: true, edge: 1 }).box(71.5, 78.4, 1, 2, INK, 0);
  p.line([86, 81, 90, 81], LEAD, 0, 5).line([86, 81, 92, 81], LEAD, 5, 3);
}
/** A glass tube, and what's in it: cold, warm, bright, broken, and then nothing with a color. */
function gauge(p: Paint, state: number): void {
  p.box(90, 71, 20, 18, OAK, (_, __, u, v) => 5.2 - u * 1.4 - v, { ink: true, edge: 1.2 }).box(93, 73, 6, 14, INK, 1, { ink: true });
  const inside = ([['#1c3060', '#4470a0', '#a0d4e0', '#ffffff'], ['#6c2418', '#c05020', '#f09038', '#ffd880'], ['#8c5010', '#e8a020', '#ffe060', '#ffffff'], ['#8c2018', '#f04820', '#ffb040', '#ffffff'], ['#28282c', '#545458', '#8c8c8c', '#c0c0bc']] as const)[state - 1];
  const top = [84, 80.5, 76, 73.6, 73.6][state - 1];
  p.box(94, 73.5, 4, 13, CRYSTAL, 2.4, { glows: true }).box(94, top, 4, 86.5 - top, inside, (_, __, u, v) => 5.6 - u * 2 - v * 1.6, { glows: state < 5 }).box(94.5, 74, 0.5, 11, CRYSTAL, 7, { glows: true }).ball(96, 86, 2.6, 2.2, inside, { ink: true, glows: state < 5 }, 4.6);
  for (let i = 0; i < 4; i++) p.box(100.5, 84 - i * 3.5, 6, 2.2, [CRYSTAL, STUFF.gold, STUFF.lamp, STUFF.red][i], state > i && state < 5 ? 5.4 : 1.6, { glows: state > i && state < 5 });
  if (state === 4) p.line([94, 75, 97, 77.4, 95, 80, 98, 83, 96, 86], INK, 0, 1).line([98, 79, 100, 77, 101, 78], INK, 0, 1);
  if (state > 1 && state < 5) p.lamp(96, 80, 9 + state * 3, ['', '#ffb040', '#ffe060', '#ff6030'][state - 1], 0.45);
}
function window(p: Paint): void {
  const inside = (x: number, y: number) => around(WINDOW, x / S, y / S)[0] >= 0;
  p.fill(opening(WINDOW), ['#0c0a2c', '#1a1448', '#2c2268', '#443488', '#6c58a8', '#a88cc4', '#ecd0d4'], (x, y, _, v) => 0.8 + v * 4 + (cloud(x / 16, y / 3, 6) > 0.62 ? 1.2 : 0), { glows: true }).box(71, 50, 26, 8, ['#0e143a', '#24356c', '#5c80a4', '#f0fce8'], (x, y) => 2.4 + (cloud(x / 6, y / 1.2, 4) > 0.58 ? 2.6 : 0) + Math.exp(-(((x / S - 88) / 4) ** 2)) * 2, { glows: true, holes: inside }); moonOn(p, 88, 29, 5.4); for (const [x, y] of [[76, 26], [79, 34], [94, 40], [83, 18]]) p.dot(x, y, '#f0e8ff', 6, true);
  p.box(83.5, 14, 1.5, 44, LEAD, 4); p.box(71, 40, 13, 1.2, LEAD, 4); archway(p, WINDOW, 5, STONE, { mid: 4.2, steps: 2, seed: 3, sill: true, stones: 5 });
  // One casement, that won't shut.
  p.fill([97, 31, 108, 25, 108, 62, 97, 58], LEAD, 4, { ink: true, edge: 1, holes: (x, y) => { const u = (x / S - 97) / 11; const t = 31 - u * 6; const b = 58 + u * 4; const v = (y / S - t) / (b - t); return [0.5].every(() => u > 0.14 && u < 0.86 && v > 0.05 && v < 0.95 && Math.abs(v - 0.5) > 0.03); } }).fill([98.4, 32, 106.6, 27.4, 106.6, 60, 98.4, 57], CRYSTAL, (x, y) => 3 + ((x * 2 + y) % 26 < 5 ? 2.4 : 0), { glows: true, holes: (x, y) => (x + y) % 2 === 0 && (x * 2 + y) % 26 >= 5 });
}

export const scriptorium: Art = {
  air: 'scriptorium', light: INDOORS,
  lamps: [{ x: 192, y: 58, r: 62, color: '#ffb058', power: 0.75 }, { x: 248, y: 58, r: 54, color: '#ffb058', power: 0.65 }, { x: 88, y: 50, r: 56, color: '#a8b4f8', power: 0.35 }],
  layers: [{ depth: 1, paint: (p) => {
    p.air('#f0e0ec', '#524a98');
    wall(p, 0, 0, 320, 105, STONE, { mid: 2.9, seed: 21 });
    // The ribs of the ceiling, coming down between the furniture.
    for (const [x, y] of [[54, 34], [110, 30], [191, 30], [247, 32], [314, 30]]) { for (const d of [-1, 1]) p.line([x, y + 4, x + d * 3, y - 8, x + d * 13, y - 21, x + d * 32, y - 36], STONE, 1, 8, { soft: true }).line([x, y + 4, x + d * 3, y - 8, x + d * 13, y - 21, x + d * 32, y - 36], STONE, d < 0 ? 4.8 : 3.4, 6, { soft: true }).line([x, y + 4, x + d * 3 - 0.5, y - 8, x + d * 13 - 1, y - 21, x + d * 32 - 1, y - 36], STONE, 5.8, 1, { soft: true }); p.fill([x - 4, y + 2, x + 4, y + 2, x + 2.4, y + 7, x, y + 11, x - 2.4, y + 7], STONE, (_, __, u) => 5.4 - u * 2.4, { ink: true, edge: 1 }); }
    passage(p, DOOR, { lit: 1.2 }); archway(p, DOOR, 6.4, STONE, { mid: 4.2, steps: 3, seed: 4, stones: 6 });
    window(p); flags(p, 320, 104, FLAG, { mid: 3.1, seed: 19, shine: 1.2 });
    // A rug, worn to the shape of whoever weaves.
    p.fill([196, 110, 306, 110, 318, 124, 186, 124], VELVET, (x, y, u, v) => 3.4 + (Math.abs(u - 0.5) > 0.46 || v < 0.12 || v > 0.86 ? 1.4 : 0) + ((Math.round(x + y * 2) % 22 < 3 || Math.round(x - y * 2 + 900) % 22 < 3) ? 0.9 : 0) + (cloud(x / 12, y / 4, 3) - 0.5) * 1.8, { ink: true });
    books(p); loom(p); cabinet(p, false);
    for (const x of [192, 248]) sconce(p, x, 62, 0.62);
    bowl(p);
    for (const [x, y, c] of [[166, 112, VELLUM], [172, 114, VELLUM], [128, 116, VELLUM]] as const) p.fill([x - 5, y, x + 3, y - 1.6, x + 6, y + 0.8, x - 2, y + 2.6], c, 5, { ink: true }).box(x - 2, y, 4, 0.5, INK, 3);
    p.lamp(88, 30, 40, '#a0b0ff', 0.4, 1, 1).lamp(96, 114, 50, '#a0b0ff', 0.4, 0.3, 1.3).lamp(192, 110, 60, '#ffa850', 0.45, 0.3, 1.3).lamp(248, 110, 60, '#ffa850', 0.4, 0.3, 1.3); reflect(p, 90, 110, 7, 16, PALE, 3.6);
    p.wash('#05030f', (x, y) => 0.45 * Math.max(0, (y - 118) / 26) + 0.45 * Math.max(0, (18 - y) / 30) + 0.35 * Math.max(0, 1 - Math.min(x, 320 - x) / 36));
  } }],
  objects: {
    cabinet: (p) => cabinet(p, true), ...waiting(276, 62),
    cinderGauge: gauge,
    cinderFire: (p) => { const PALEFIRE = ['#6c6878', '#94909c', '#bcb8bc', '#dcd8d4', '#f4f0e8', '#ffffff']; p.fill([57, 79, 56, 72, 60, 66, 61, 71, 65, 60, 68, 67, 72, 54, 76, 66, 80, 60, 82, 70, 86, 65, 88, 73, 86, 80, 72, 82], PALEFIRE, (x, y, u, v) => 1.4 + v * 3.6 + (1 - Math.abs(u - 0.5) * 2) * 2 + (cloud(x / 4, y / 6, 3) - 0.5) * 2, { glows: true, soft: true }); p.lamp(72, 72, 60, '#dcd8e0', 0.5, 1, 1.4); },
  },
  live: (l, t, on) => {
    for (const x of [192, 248]) flicker(l, t, x, 53.5, 0.8);
    // The curtain. There's a wind, and it has the run of the place.
    const blow = 0.6 + 0.4 * Math.sin(t * 0.9) + 0.3 * drift(t * 0.7, 3);
    l.line(62, 12, 92, 11, '#4a4058', 1, 3).line(62, 11.5, 92, 10.5, '#9c8ca0', 1, 1);
    for (let i = 0; i < 15; i++) { const x = 63 + i * 0.95; for (let y = 0; y < 54; y += 1) { const v = y / 54; const a = x + v * v * blow * (9 + i * 0.2) + Math.sin(v * 7 - t * 2.4 + i * 0.3) * v * 1.6; const fold = Math.sin(i * 1.5 + v * 2 + t * 0.4); l.box(a, 12 + y, 1, 1, i === 14 || i === 0 ? '#4c1428' : fold > 0.4 ? '#c04a48' : fold > -0.3 ? '#982e3c' : '#701c34'); } }
    if (on.cinderFire) { for (const [x, s] of [[64, 1.8], [72, 2.6], [80, 1.9]]) flicker(l, t + x, x, 80, s, ['#a8a4b0', '#e8e4e4', '#ffffff']); for (let i = 0; i < 16; i++) { const u = (t * 0.2 + i / 16) % 1; l.dot(60 + (i * 7) % 26 + Math.sin(t + i) * 4 + u * 16, 70 - u * 70, '#c8c4c4', 1 - u); } }
    else if ((on.cinderGauge ?? 1) > 1) l.glow(72, 78, 18, '#ffe0a0', 0.14 * (on.cinderGauge ?? 1) * (0.7 + 0.3 * Math.sin(t * 5)));
    for (const [i, [x, y]] of [[137, 75], [144, 74.6], [155, 74], [160, 81], [139, 82]].entries()) if (Math.sin(t * 0.8 + i * 1.7) > 0.6) l.dot(x, y, '#fffbe0', 1, 2);
    // Gold, going across by itself.
    const u = (t * 0.17) % 1; l.box(206 + u * 28, 65, 1, 0.5, '#ffe9a0', Math.sin(u * 3.14)).glow(206 + u * 28, 65, 5, '#ffd870', 0.5 * Math.sin(u * 3.14));
  },
  over: (l, t) => motes(l, t, 70, 20, 230, 100, 20, '#ffe8d0', 0.6),
};
