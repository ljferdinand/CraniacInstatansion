/** Upstairs: 480 by 136. One of the doors wasn't there this morning. */
import { STUFF, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { BONE, BRASS, IRON, LAGOON, MAHOGANY, PLUM, WALNUT, boardsIn, corners, door, dust, flicker, gilt, plaque, rug, sconce, walls } from './house.ts';

const CREAMY = ['#3a3050', '#5c4c64', '#857078', '#ac948a', '#cdb9a2', '#e6d8bc', '#f6eeda', '#ffffff'];

/** The bells on a door, where they hang. */
const BELLS: readonly [number, number][] = [[258, 50], [264, 55], [270, 51], [276, 56]];

export const landing: Art = {
  air: 'house',
  light: { tint: '#ecd6d4', shade: '#9a8cc8', rim: '#ffc476', from: 1, ground: 0.5 },
  lamps: [{ x: 240, y: 34, r: 110, color: '#ffb050', power: 0.5 }, { x: 373, y: 100, r: 30, color: '#ff5a3a', power: 0.4 }],
  layers: [{
    depth: 1,
    paint: (p, w) => {
      p.air('#c4bcdc', '#8078c8');
      walls(p, w, { paper: PLUM, motif: 'flower', mid: 2.8, print: 1.1, seed: 21 });
      boardsIn(p, w, 100, WALNUT, 15);
      rug(p, 66, 108, 390, 20, PLUM, BRASS, LAGOON, 8);
      // The top of the stairs: a hole in the floor with a rail around it.
      p.fill([0, 74, 64, 74, 64, 110, 0, 110], STUFF.night, (_, __, u, v) => 1.6 - v * 1.4 + (1 - u) * 0.6, { ink: true });
      for (let k = 0; k < 7; k++) { const x = 56 - k * 8; p.box(x - 1, 78 + k * 4.6, 10, 2, MAHOGANY, (_, b) => 5.6 - k * 0.5 - (b & 1), { ink: true }).box(x, 80 + k * 4.6, 8, 30 - k * 4.6, MAHOGANY, 2.6 - k * 0.25).box(x + 2, 79.5 + k * 4.6, 5, 30 - k * 4.6, STUFF.red, 2.4 - k * 0.25); }
      for (let x = 3, k = 0; x < 60; x += 9, k++) p.box(x, 54, 2, 50, MAHOGANY, (_, __, u) => 5.4 - u * 3.4, { ink: true }).box(x - 0.5, 66, 3, 4, MAHOGANY, 5, { ink: true }).box(x - 0.5, 84, 3, 3, MAHOGANY, 5, { ink: true });
      p.box(0, 51, 62, 3.5, MAHOGANY, (_, __, ___, v) => 6 - v * 3, { ink: true, edge: 1 }).box(0, 101, 62, 3, MAHOGANY, 4, { ink: true, edge: 1 });
      p.box(59, 47, 7, 57, MAHOGANY, (_, __, u) => 5.6 - u * 3, { ink: true, edge: 1 }).box(61, 56, 3, 40, MAHOGANY, 2, { edge: -1.4 }).ball(62.5, 43, 3.8, 3.8, BRASS, { ink: true }, 4.2).dot(61, 41.5, BRASS, 7);
      plaque(p, 30, 42, 'DOWN');
      // The frame she lives in, hung by somebody in a hurry.
      const lean = (x: number, y: number) => [x + (y - 38) * 0.075, y - (x - 104) * 0.075];
      const quad = (x: number, y: number, a: number, b: number) => [...lean(x, y), ...lean(x + a, y), ...lean(x + a, y + b), ...lean(x, y + b)];
      p.line([...lean(92, 15), 106, 9, ...lean(117, 15)], IRON, 5).dot(106, 8.5, BRASS, 6);
      p.tone(quad(84.5, 18, 46, 47), -1.4);
      p.fill(quad(82, 15, 45, 47), BRASS, (x, y, u, v) => 4.4 - u - v + ((x + y) % 6 < 2 ? 0.7 : 0), { ink: true, edge: 1.4 }).fill(quad(84.5, 17.5, 40, 42), BRASS, 1.6).fill(quad(85, 18, 39, 41), BRASS, 4.2, { edge: 1 }).fill(quad(87, 20, 35, 37), STUFF.night, 0.4).fill(quad(87.5, 20.5, 34, 36), LAGOON, (x, y, u, v) => 1 + (1 - Math.hypot(u - 0.5, v - 0.4)) * 2 + (cloud(x / 8, y / 8, 3) - 0.5) * 1.3);
      for (const [x, y] of [[84, 17], [125, 17], [84, 60], [125, 60]]) { const [a, b] = lean(x, y); p.ball(a, b, 2.6, 2.6, BRASS, { ink: true }, 4.2); }
      // The laundry chute. Mind the edge.
      p.tone([146, 80, 178, 80, 178, 83, 146, 83], -1.3);
      p.box(144, 54, 32, 26, STUFF.steel, (_, __, u, v) => 5.4 - u * 1.6 - v * 0.8, { ink: true, edge: 1.4, grain: (x, y) => (cloud(x / 24, y / 1.5, 9) - 0.5) * 1.2 }).box(148, 62, 24, 15, STUFF.night, (_, __, ___, v) => 1.6 - v * 1.6, { ink: true, edge: -1 });
      p.fill([148, 62, 172, 62, 170, 57, 150, 57], STUFF.steel, (_, __, u) => 6 - u * 2, { ink: true, edge: 1 }).box(155, 58.5, 10, 1.5, IRON, 4, { ink: true }); for (const [x, y] of [[146, 56], [173.5, 56], [146, 77.5], [173.5, 77.5]]) p.dot(x, y, STUFF.steel, 7).dot(x + 0.5, y + 0.5, STUFF.steel, 1);
      // A sleeve that nearly got away.
      p.fill([158, 77, 163, 76, 165, 84, 163.5, 90, 160, 90.5, 159.5, 84], BONE, (_, __, u, v) => 5.6 - u * 2 - v, { ink: true, soft: true }).line([160, 88.4, 164, 88], STUFF.red, 4);
      plaque(p, 160, 48, 'DIRT', STUFF.steel);
      // Linen, and then two bedrooms' worth of doors.
      door(p, 192, { wood: CREAMY, frame: CREAMY, words: 'LINEN', mid: 4.2, seed: 41 });
      door(p, 248, { wood: LAGOON, seed: 42 });
      for (const [x, y] of BELLS) p.line([x, 44, x, y], STUFF.red, 4).dot(x, 43.5, IRON, 6);
      door(p, 304, { seed: 43 });
      p.tone([314, 56, 338, 56, 338, 57.5, 314, 57.5], -1.3).line([318, 47, 325, 42, 332, 47], IRON, 5).fill([313, 47, 336.5, 46.5, 337, 55.5, 313.5, 56], BONE, (_, __, u, v) => 5.6 - u - v * 0.6, { ink: true, edge: 1 }).text('SHHH', 325.25, 51.5, STUFF.night, 1);
      // The other door. Narrower than a door, and it isn't quite the color of the rest.
      p.box(361, 41, 24, 63, IRON, 1.6, { ink: true }).fill([362.5, 42.5, 383, 43.5, 383, 101.5, 362.5, 101.5], IRON, (x, y, u, v) => 2.6 - u * 0.8 - v * 0.4 + (cloud(x / 2.6, y / 26, 44) > 0.62 ? -0.9 : 0.1), { edge: 1 });
      for (const [y, h] of [[47, 22], [74, 22]]) p.box(366, y, 14, h, IRON, 1, { edge: -1 }).box(367.5, y + 1.5, 11, h - 3, IRON, 2.6, { edge: 0.8 });
      // No sign. Only scratches, at about the height of a kid.
      for (const [x, y] of [[367, 63], [369.5, 62], [372, 62.6], [374.5, 64], [368, 70], [370.4, 69.4]]) p.line([x, y, x + 1.6, y + 9], IRON, 6).line([x + 0.5, y, x + 2.1, y + 9], IRON, 0.6);
      p.ball(379.5, 72.5, 1.3, 1.3, STUFF.steel, { ink: true }, 5).box(362.5, 101.5, 20.5, 2, ['#3c0c1c', '#7c1c20', '#c8402a', '#ff8a48'], 5, { glows: true });
      // The way to the attic.
      p.box(406, 0, 60, 7, STUFF.night, 0.4, { ink: true }).fill([404, 7, 468, 7, 470, 10, 402, 10], MAHOGANY, 4.4, { ink: true, edge: 1.2 }).fill([462, 9, 478, 15, 476, 18, 460, 11], WALNUT, 4, { ink: true, edge: 1.2 });
      for (const x of [418, 442]) { p.tone([x + 5, 10, x + 8, 10, x + 8, 104, x + 5, 104], -1.1); p.box(x, -2, 4, 106, WALNUT, (a, b, u) => 5.4 - u * 2.6 + (cloud(a / 2, b / 30, 4) > 0.66 ? -0.9 : 0), { ink: true }); }
      for (let y = 14; y < 102; y += 11) p.tone([422, y + 3, 442, y + 3, 442, y + 5, 422, y + 5], -1.1).box(421, y, 22, 3, WALNUT, (x, _, u, v) => 5.6 - v * 2.4 - Math.abs(u - 0.5) + (Math.abs(x - 864) < 10 ? 0.7 : 0), { ink: true });
      // A small round window would be nice here. Instead: a smaller portrait, with its face to the wall.
      gilt(p, 388, 24, 12, 15, { wide: 1.5, hang: 4 }); p.box(389.5, 25.5, 9, 12, WALNUT, 3.4, { edge: 0.8 }).line([390, 26, 398, 37], WALNUT, 1.6).line([398, 26, 390, 37], WALNUT, 1.6);
      sconce(p, 240, 33, 0.95);
      p.lamp(240, 112, 86, '#ff9a40', 0.5, 0.26, 1.3).lamp(373, 105, 26, '#ff4a2c', 0.7, 0.3, 1.6).lamp(430, 4, 50, '#7890e0', 0.3, 1, 1).lamp(104, 40, 36, '#ffc070', 0.25);
      corners(p, w, 0.6);
    },
  }],
  objects: {
    // Level, for once.
    frame: (p) => {
      gilt(p, 80, 12, 51, 54, { wide: 6.5, hang: 4, mid: 4 });
      p.box(86.5, 18.5, 38, 41, LAGOON, (x, y, u, v) => 1 + (1 - Math.hypot(u - 0.5, v - 0.4)) * 2 + (cloud(x / 8, y / 8, 3) - 0.5) * 1.3, { edge: -0.6 });
    },
  },
  live: (l, t) => {
    flicker(l, t, 240, 33, 5);
    // Whatever is behind it has lit something, and is pacing.
    const x = 373 + Math.sin(t * 0.8) * 7;
    l.glow(x, 103, 18, '#ff5a2c', 0.3 + 0.15 * drift(t * 3, 1), 0.3);
    l.box(x - 3 + Math.sin(t * 0.8) * 2, 101.5, 2, 2, '#1a0814').box(x + 2 + Math.sin(t * 0.8) * 2, 101.5, 2, 2, '#1a0814');
    // Small bells, and a draft.
    BELLS.forEach(([bx, by], i) => {
      const a = Math.sin(t * 2.1 + i) * 0.4 * (0.3 + drift(t * 0.5, 30));
      l.put('landing bell', 0, 0, 7, 8, (p) => p.fill([1, 6, 2, 4, 2.4, 1.6, 3.5, 1, 4.6, 1.6, 5, 4, 6, 6], BRASS, (_, __, u, v) => 6 - u * 2.6 - v, { ink: true, soft: true }).box(3, 6, 1, 1, BRASS, 6), { dx: bx - 3.5 + a * 2, dy: by - 1 });
    });
    dust(l, t, 404, 10, 56, 90, 10, '#b0bcf0');
    dust(l, t, 200, 14, 90, 88, 9);
  },
};
