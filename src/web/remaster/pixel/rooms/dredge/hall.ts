/** The front hall: 480 by 136, and more doors than it needs. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import type { Art } from '../art.ts';
import { BONE, BOTTLE, BRASS, IRON, MAHOGANY, WALNUT, WINE, boardsIn, corners, door, dust, flicker, gilt, rug, sconce, walls } from './house.ts';

/** The face of the big clock, and its hands: where the little one and the big one point, in hours. */
const FACE = [167.5, 31, 8.6] as const;
function face(p: Paint, little: number, big: number): void {
  const [x, y, r] = FACE;
  p.oval(x, y, r, r, BRASS, 4.4, { ink: true, edge: 1.4 }).oval(x, y, r - 1.2, r - 1.2, BONE, (_, __, u, v) => 5.6 - (u + v) * 0.9, { edge: -1 });
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; p.box(x + Math.sin(a) * (r - 2.4) - 0.5, y - Math.cos(a) * (r - 2.4) - 0.5, k % 3 ? 0.5 : 1, k % 3 ? 0.5 : 1, STUFF.night, 1); }
  p.oval(x, y, 2.4, 2.4, BRASS, 3.4);
  for (const [at, long, wide] of [[little, r * 0.5, 2], [big, r * 0.78, 1]]) { const a = (at / 12) * Math.PI * 2; p.line([x, y, x + Math.sin(a) * long, y - Math.cos(a) * long], STUFF.night, 0, wide); }
  p.dot(x, y, BRASS, 6);
}
function clock(p: Paint): void {
  const grain = (a: number, b: number) => (cloud(a / 2.4, b / 40, 12) > 0.64 ? -0.8 : cloud(a / 2.4, b / 40, 12) < 0.3 ? 0.5 : 0);
  p.fall(184, 20, 5, 82, -1.5, -0.6, true).shadow(168, 104, 22, 3, 2.6);
  // Foot, waist, hood, and something like a hat.
  p.fill([150.5, 104, 150.5, 99, 153, 96, 183, 96, 185.5, 99, 185.5, 104], MAHOGANY, (_, __, u) => 4.6 - u * 1.8, { ink: true, edge: 1.3 });
  p.box(153, 80, 30, 17, MAHOGANY, (_, __, u) => 4.2 - u * 1.6, { ink: true, edge: 1.2, grain }).box(156, 83, 24, 11, MAHOGANY, (_, __, u) => 3.4 - u, { edge: -1.5, grain }).box(158, 85, 20, 7, MAHOGANY, (_, __, u) => 4.4 - u * 1.2, { edge: 1, grain });
  p.box(155, 44, 26, 37, MAHOGANY, (_, __, u) => 4.4 - u * 1.8, { ink: true, edge: 1.2, grain });
  p.box(158.5, 47, 18.5, 31, BRASS, 3.6, { ink: true, edge: 1 }).box(159.5, 48, 16.5, 29, STUFF.night, (_, __, ___, v) => 1.4 + v * 0.8);
  // Weights on their chains.
  for (const [x, y] of [[163, 60], [172.5, 66]]) p.line([x, 48, x, y], BRASS, (_, b) => (b % 2 ? 5 : 2)).box(x - 1.5, y, 3, 7, BRASS, (_, __, u) => 5.6 - u * 3, { ink: true });
  p.box(152, 41, 32, 4, MAHOGANY, (_, __, ___, v) => 5 - v * 3, { ink: true, edge: 1 });
  p.box(154, 20, 28, 21.5, MAHOGANY, (_, __, u) => 4.6 - u * 1.8, { ink: true, edge: 1.2, grain });
  for (const x of [153.5, 179.5]) p.box(x, 20, 3, 21, MAHOGANY, (a, b, u) => 6 - u * 3 + ((a + b) % 6 < 2 ? -1.2 : 0), { ink: true }).box(x - 0.5, 20, 4, 1.5, BRASS, 5).box(x - 0.5, 39.5, 4, 1.5, BRASS, 5);
  p.box(151.5, 17, 33, 3.5, MAHOGANY, (_, __, ___, v) => 5.4 - v * 3, { ink: true, edge: 1 });
  for (const s of [-1, 1]) p.fill([168 + s * 15, 17, 168 + s * 15, 13.5, 168 + s * 9, 13, 168 + s * 5, 9.5, 168 + s * 2.5, 9.5, 168 + s * 2.5, 12, 168 + s * 4, 17], MAHOGANY, (_, __, ___, v) => 5.4 - v * 2.6 - (s > 0 ? 0.8 : 0), { ink: true, edge: 1.2, soft: true });
  p.box(166.5, 11, 3, 6, MAHOGANY, 4, { ink: true }).ball(168, 9.6, 2, 2.2, BRASS, { ink: true }, 4);
}

/** Thirteen steps. Anybody who counts them going down gets twelve. */
function stairs(p: Paint): void {
  const step = (k: number) => [196 + k * 8, 98 - k * 7];
  // The side of it, in panels, and a cupboard under there.
  const side: number[] = [196, 104];
  for (let k = 0; k < 14; k++) { const [x, y] = step(k); side.push(x, y, x + 8, y); }
  side.push(300, 104);
  p.fall(300, 0, 7, 100, -1.7, 0, true);
  p.fill(side.map((v, i) => (i % 2 ? Math.max(-4, v) : Math.min(300, v))), MAHOGANY, (x, y) => 2.9 - (x / S - 196) / 90 + ((x / S - 196) * 0.875 + y / S - 98 < 9 ? 0.9 : 0), { ink: true, grain: (x, y) => (cloud(x / 30, y / 2.2, 8) > 0.64 ? -0.7 : 0) });
  // A string along the slope.
  p.line([199, 104, 300, 15.6], MAHOGANY, 1, 2).line([200, 104, 300, 16.6], MAHOGANY, 5, 1);
  for (const [x, top] of [[254, 64], [277, 44]]) p.fill([x, 100, x, top + 8, x + 19, top - 8.6, x + 19, 100], MAHOGANY, 1).fill([x + 1, 99, x + 1, top + 8.6, x + 18, top - 6, x + 18, 99], MAHOGANY, 2.5, { edge: -1.2 }).fill([x + 3.5, 96, x + 3.5, top + 10.5, x + 15.5, top + 0.2, x + 15.5, 96], MAHOGANY, (_, __, u, v) => 3.4 - u - v * 0.4, { edge: 1.2 });
  // Treads with a runner on them, and brass rods to hold it down.
  for (let k = 12; k >= 0; k--) {
    const [x, y] = step(k);
    p.box(x - 1, y, 10, 1.5, MAHOGANY, (_, b) => 6 - (b & 1) * 1.6, { ink: true }).box(x, y + 1.5, 1, 6, MAHOGANY, 1.2).tone([x, y + 2, x + 9, y + 2, x + 9, y + 3.5, x, y + 3.5], -1.3);
  }
  // The cupboard: three boards, a slot, and a latch on the outside.
  p.box(216, 76, 32, 28, MAHOGANY, 1, { ink: true }).box(217, 77, 30, 27, WALNUT, (_, __, u, v) => 4.2 - u * 0.8 - v * 0.6, { edge: 1.4, grain: (x, y) => ((x - 434) % 20 === 0 ? -2 : (x - 434) % 20 === 1 ? 0.8 : cloud(x / 2.2, y / 30, 4) > 0.64 ? -0.8 : 0) });
  for (const y of [79, 98]) p.box(217, y, 30, 3, WALNUT, 4.4, { edge: 1.2, ink: true }).dot(219, y + 1, IRON, 6).dot(244, y + 1, IRON, 6);
  p.box(221.5, 83.5, 21, 9, IRON, 3.4, { ink: true, edge: 1.2 }).box(223, 85, 18, 6, STUFF.night, 0.2, { edge: -0.4 }).box(243, 93, 3, 4, IRON, 4.4, { ink: true, edge: 1 }).dot(244, 95, STUFF.night, 0);
}
/** In front of the steps: turned spindles, a rail, and a post with a ball on it that everybody has touched. */
function rail(p: Paint): void {
  for (let k = 0; k < 13; k++) {
    const [x, y] = [200 + k * 8, 98 - k * 7];
    const top = y - 27;
    p.box(x - 0.5, top, 2.5, 27, MAHOGANY, (_, b, u) => { const v = (b / S - top) / 27; return 5.4 - u * 3.4 + (v > 0.28 && v < 0.34 || v > 0.62 && v < 0.68 ? 1 : 0); }, { ink: true }).box(x - 1, top + 11, 3.5, 4, MAHOGANY, (_, __, u) => 5.6 - u * 3.6, { ink: true });
  }
  p.fill([194, 73.6, 300, -19.2, 300, -14.6, 194, 78.2], MAHOGANY, (_, __, ___, v) => 5 - v * 0.4, { ink: true, edge: 1.6 }).line([196, 72.6, 300, -18.4], STUFF.cream, 5, 1);
  p.box(192.5, 65, 7.5, 39, MAHOGANY, (_, __, u) => 5.6 - u * 3, { ink: true, edge: 1 }).box(194.5, 72, 3.5, 24, MAHOGANY, 2, { edge: -1.4 }).box(191.5, 63, 9.5, 3, MAHOGANY, 5.4, { ink: true, edge: 1.2 }).box(191.5, 101, 9.5, 3, MAHOGANY, 4, { ink: true, edge: 1.2 });
  p.ball(196.3, 59, 4, 4, BRASS, { ink: true }, 4.2).dot(194.6, 57.2, BRASS, 7).dot(195.1, 57, BRASS, 7);
}

/** Somebody's profile, cut out of black paper. */
const silhouette = (p: Paint, x: number, y: number, s: number, hat: number) => {
  gilt(p, x - 9, y - 11, 18, 22, { wide: 2.5, hang: 5 });
  p.box(x - 6.5, y - 8.5, 13, 17, BONE, (_, __, u, v) => 4.6 - u * 0.8 - v * 0.8);
  p.fill([x - 5, y + 8.5, x - 4.4, y + 4.6, x - 1, y + 3.4, x - 0.6 * s, y + 1, x + 2.6 * s, y + 1.6, x + 2.8 * s, y - 0.4, x + 4 * s, y - 1, x + 2.8 * s, y - 3.4, x + 2 * s, y - 6, x - 2 * s, y - 6, x - 3.6 * s, y - 3, x - 2.6 * s, y + 1, x + 1.6, y + 3.6, x + 5, y + 5, x + 5.4, y + 8.5], STUFF.night, 0.6);
  if (hat) p.box(x - 3, y - 7.5, 6, 3, STUFF.night, 0.6).box(x - 4.5, y - 5, 9, 0.8, STUFF.night, 0.6);
};

export const hall: Art = {
  air: 'house',
  light: { tint: '#f4dccb', shade: '#a587b8', rim: '#ffc476', from: 1, ground: 0.5 },
  lamps: [{ x: 360, y: 38, r: 110, color: '#ffb050', power: 0.5 }, { x: 52, y: 40, r: 80, color: '#ffb050', power: 0.3 }],
  layers: [{
    depth: 1,
    paint: (p, w) => {
      p.air('#cdbcd6', '#8d7cc4');
      walls(p, w, { paper: WINE, motif: 'damask', mid: 2.9, print: 1.1, seed: 5 });
      boardsIn(p, w, 100, WALNUT, 3);
      rug(p, 54, 108, 392, 20, STUFF.red, BRASS, BOTTLE, 6);
      door(p, 8, { words: 'OUT', seed: 3 });
      // The guest book, open at a page with room on it.
      p.shadow(79, 104, 16, 2.6, 2.4);
      p.box(77, 76, 3.5, 25, MAHOGANY, (_, __, u) => 5.6 - u * 3.6, { ink: true }).ball(78.8, 88, 3.2, 3, MAHOGANY, { ink: true }, 3.6).fill([68, 104, 71, 100.5, 76, 99.5, 82, 99.5, 87, 100.5, 90, 104], MAHOGANY, (_, __, u) => 5 - u * 2, { ink: true, edge: 1 });
      p.fill([63, 75, 65.5, 67, 92.5, 67, 95, 75, 95, 77.5, 63, 77.5], MAHOGANY, (_, __, ___, v) => 5 - v * 3, { ink: true, edge: 1 });
      p.fill([66, 74, 68, 66, 78, 67.2, 79, 75], STUFF.paper, (_, __, u) => 6 - u * 1.8, { ink: true }).fill([79, 75, 79.5, 67.2, 90, 66, 92, 74], STUFF.paper, (_, __, u) => 4.4 + u * 1.2, { ink: true });
      for (let k = 0; k < 4; k++) p.line([69 - k * 0.3, 68.6 + k * 1.5, 76 - k * (k === 3 ? 1.4 : 0.2), 69.2 + k * 1.5], STUFF.steel, 1.6).line([81, 69.2 + k * 1.5, k === 3 ? 83 : 88, 68.8 + k * 1.5], STUFF.steel, 1.6);
      p.line([88, 66, 92, 59, 95, 54], BONE, 6, 2).line([89.5, 64, 94.5, 54], BONE, 3).line([86.8, 68.4, 88, 66], STUFF.night, 0);
      // House rules. There used to be one. The rest are in smaller and smaller writing.
      p.tone([108, 48, 146, 48, 146, 50.5, 108, 50.5], -1.4);
      p.box(106, 13, 38, 35, MAHOGANY, 4, { ink: true, edge: 1.4 }).box(108.5, 15.5, 33, 30, STUFF.paper, (x, y, u, v) => 5 - u * 0.5 - v * 0.9 + (cloud(x / 8, y / 8, 3) > 0.7 ? -0.9 : 0), { edge: -1 });
      p.text('THE', 125, 20, STUFF.night, 1).text('RULE', 125.5, 27, STUFF.red, 3.2, { font: 'big' });
      for (let k = 0; k < 5; k++) p.box(112 + k * 0.6, 33.5 + k * 2.2, 26 - k * 1.2 - chance(k, 1, 7) * 7, 0.5, STUFF.night, 2);
      p.dot(125, 13, IRON, 6);
      // The telephone. Its cord goes nowhere.
      p.shadow(122, 104, 20, 2.6, 2.4);
      for (const x of [107, 133]) p.fill([x, 80, x + 3, 80, x + 2.4, 92, x + 3.6, 104, x - 0.6, 104, x + 0.6, 92], MAHOGANY, (_, __, u) => 5.2 - u * 3, { ink: true });
      p.box(109, 83, 25, 1, MAHOGANY, 1.4).box(106, 78.5, 31, 5, MAHOGANY, (_, __, u) => 4 - u, { ink: true, edge: 1.2 }).oval(121.5, 81, 1, 1, BRASS, 6).fill([103.5, 78, 105, 75.5, 139, 75.5, 140.5, 78], MAHOGANY, (x, _, u, v) => 5.6 - v * 1.6 - u * 0.6 + (cloud(x / 18, 1, 3) > 0.62 ? 0.8 : 0), { ink: true, edge: 1 });
      // A doily, for dignity.
      p.fill([108, 77, 110, 74.5, 134, 74.5, 136, 77], BONE, (x) => 5 - (x % 3 === 0 ? 1.4 : 0)); for (let x = 108; x < 136; x += 2.5) p.oval(x + 1, 77.4, 1, 1, BONE, 5);
      p.fill([111, 75.5, 112.5, 68.5, 115.5, 66, 128.5, 66, 131.5, 68.5, 133, 75.5], IRON, (_, __, u, v) => 4.6 - v * 2 - u * 1.4, { ink: true, edge: 1.5 });
      p.oval(122, 71, 4.6, 4.2, BONE, 4.6, { ink: true, edge: 1 }).oval(122, 71, 1.5, 1.4, BRASS, 5); for (let k = 0; k < 9; k++) { const a = 0.5 + k * 0.62; p.oval(122 + Math.cos(a) * 3.1, 71 + Math.sin(a) * 2.8, 0.55, 0.55, STUFF.night, 0); }
      for (const x of [115.5, 126]) p.box(x, 63, 2.5, 4, IRON, 4, { ink: true, edge: 1 });
      p.fill([106.5, 62.5, 109, 58.8, 114, 58.5, 117, 60.6, 127, 60.6, 130, 58.5, 135, 58.8, 137.5, 62.5, 137, 65.6, 131, 65.6, 129, 63.4, 115, 63.4, 113, 65.6, 107, 65.6], IRON, (_, __, u, v) => 5.6 - v * 3.6 - u * 0.8, { ink: true, edge: 1, soft: true });
      // Chewed.
      p.line([135, 74.5, 139, 78, 142.5, 84, 140.8, 90, 138.8, 94.5], IRON, (x, y) => ((x + y) % 3 ? 1.4 : 4.4), 2, { soft: true }).dot(138.5, 95, BRASS, 6).dot(138, 95.5, STUFF.red, 4).dot(139, 96, BRASS, 5).dot(139.5, 95, STUFF.teal, 5);
      clock(p);
      face(p, 2.08, 1);
      silhouette(p, 210, 33, 1, 0);
      silhouette(p, 232, 21, -1, 1);
      stairs(p);
      rail(p);
      // Three doors in a row: down, dinner, kitchen.
      door(p, 312, { words: 'DOWN', wood: IRON, mid: 3.2, seed: 11 });
      // A bar across it, and a lock that is newer than the door.
      for (const y of [47, 92]) p.box(317, y, 20, 3, IRON, 5, { ink: true, edge: 1.2 }).dot(319, y + 1, IRON, 7).dot(333, y + 1, IRON, 7);
      p.box(340.5, 69.5, 7, 9, BRASS, (_, __, u) => 5 - u * 2, { ink: true, edge: 1.4 }).oval(344, 73, 1.3, 1.3, STUFF.night, 0).box(343.6, 73, 0.8, 3, STUFF.night, 0);
      door(p, 368, { words: 'DINE', seed: 21 });
      door(p, 424, { words: 'COOK', wood: BOTTLE, seed: 31 });
      // A brass plate, where hands have pushed.
      p.box(455, 62, 4, 12, BRASS, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1 });
      sconce(p, 360, 36, 0.95);
      sconce(p, 56, 36, 0.6);
      p.lamp(360, 112, 74, '#ff9a40', 0.5, 0.26, 1.4).lamp(60, 112, 60, '#ff9a40', 0.3, 0.26, 1.2).lamp(122, 24, 44, '#ffc070', 0.25);
      corners(p, w, 0.55);
    },
  }],
  objects: {
    hallClock: (p) => face(p, 7, 0),
    phone: (p) => {
      // Somebody has been clever with a bit of wire.
      p.line([135, 74.5, 139, 78, 142, 84, 141, 91, 139.5, 96, 141, 100], STUFF.night, 0, 3, { soft: true }).line([135, 74.5, 139, 78, 142, 84, 141, 91, 139.5, 96, 141, 100], BONE, (x, y) => ((x + y) % 4 ? 6 : 3), 2, { soft: true });
      p.box(138, 98, 6.5, 5, MAHOGANY, 5, { ink: true, edge: 1.2 }).box(140, 99.5, 2.5, 2, BRASS, 6);
      p.oval(117.5, 68, 0.8, 0.8, STUFF.lamp, 6, { glows: true });
    },
  },
  live: (l, t) => {
    // Its pendulum has never missed a beat. The hands are another matter.
    const a = Math.sin(t * Math.PI) * 0.16;
    const [x, y] = [167.7 + Math.sin(a) * 27, 46 + Math.cos(a) * 24];
    l.line(167.7, 48.5, x, y, '#a8783a', 0.9);
    l.put('hall bob', 0, 0, 8, 8, (p) => p.oval(4, 4, 2.8, 2.8, BRASS, (_, __, u, v) => 6.6 - (u + v) * 2, { ink: true }), { dx: x - 4, dy: y - 3 });
    l.beam(160, 48, 164, 48, 161, 70, 160, 70, '#8890c0', 0.14);
    flicker(l, t, 360, 36, 3);
    flicker(l, t + 9, 56, 36, 8, 24);
    dust(l, t, 320, 16, 90, 90, 14);
    dust(l, t, 20, 16, 80, 84, 7);
  },
};
