/** The study: 320 by 136. Thirty years of dictation. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { sky } from '../art.ts';
import { BONE, BOTTLE, BRASS, GREENWARE, IRON, LAGOON, MAHOGANY, TOBACCO, WALNUT, WINE, boardsIn, corners, door, dust, rug, walls } from './house.ts';

const SLATE = ['#0a1620', '#10222a', '#183236', '#224440', '#305a4e', '#467460', '#76988a', '#d4e6d6'];
const SPINES: Stuff[] = [WINE, LAGOON, STUFF.brick, BOTTLE, IRON, TOBACCO];
/** Volumes, standing on a shelf. Each has a label, and every label says the same. */
const books = (p: Paint, x1: number, x2: number, y: number, seed: number) => {
  for (let x = x1, k = 0; x < x2 - 3; k++) {
    const w = 4 + Math.round(chance(k, 1, seed) * 4) / 2;
    const h = 13 - chance(k, 2, seed) * 2.5;
    p.box(x, y - h, Math.min(w, x2 - x), h, SPINES[Math.floor(chance(k, 3, seed) * 6)], (_, __, u) => 5 - Math.abs(u - 0.3) * 3, { ink: true }).box(x + 1, y - h + 3, Math.min(w, x2 - x) - 2, 3, BRASS, 4.4).box(x + 0.5, y - 2.5, w - 1, 0.5, BRASS, 4);
    x += w + 0.5;
  }
};

export const study: Art = {
  air: 'house',
  light: { tint: '#ffe8c4', shade: '#9a8cae', rim: '#d8f08c', from: 1, ground: 0.5 },
  lamps: [{ x: 268, y: 62, r: 110, color: '#ffc860', power: 0.5 }],
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#d0c4c8', '#8878b8');
      walls(p, 320, { paper: TOBACCO, motif: 'damask', mid: 2.9, print: 0.9, seed: 41, wood: WALNUT });
      boardsIn(p, 320, 100, WALNUT, 31);
      rug(p, 124, 109, 166, 20, BOTTLE, BRASS, WINE, 12);
      door(p, 8, { words: 'OUT', seed: 61 });
      // A blackboard, and every inch of it orders.
      for (const x of [72, 124]) p.box(x, 58, 3, 46, WALNUT, (_, __, u) => 5 - u * 2.6, { ink: true });
      p.tone([62, 62, 146, 62, 146, 65, 62, 65], -1.4).box(58, 13, 84, 48, WALNUT, (_, __, u, v) => 5 - u - v * 0.6, { ink: true, edge: 1.5 }).box(62, 17, 76, 39, SLATE, (x, y) => 2.4 + (cloud(x / 20, y / 9, 7) - 0.5) * 2.2 + (cloud(x / 6, y / 30, 9) > 0.7 ? 0.6 : 0), { edge: -1 });
      p.text('ORDERS', 100, 24, SLATE, 7, { font: 'big' }).line([75, 29.5, 125, 29], SLATE, 6);
      ['MON: DUST', 'TUE: A GUEST', 'WED: KEEP THE GUEST', 'THU: MORE'].forEach((line, k) => p.text(line, 65 + chance(k, 1, 4) * 2, 34 + k * 4.4, SLATE, 6 + (k % 2) * 0.6, { font: 'tiny', left: true }));
      // And down the side, smaller, everything else it wants.
      for (let k = 0; k < 9; k++) for (let i = 0, w = 22 + chance(k, 2, 4) * 22; i < w; i++) if (chance(i >> 2, k, 6) > 0.24) p.px(Math.round(115 * S) + i - (k < 5 && k > 2 ? -6 : 0), Math.round((32.5 + k * 2.5) * S) + (chance(i, k, 7) > 0.5 ? 1 : 0), SLATE, 5 + chance(i, k, 8) * 1.4);
      p.line([65, 49.5, 96, 49], SLATE, 7).line([90, 46.5, 95, 46.8], STUFF.red, 4);
      p.box(60, 56, 80, 2.5, WALNUT, 5.4, { ink: true, edge: 1 }).box(68, 54.8, 6, 1.5, BONE, 6).box(78, 55, 3, 1.2, STUFF.red, 5).box(116, 53, 9, 3.2, WALNUT, 3, { ink: true }).box(116, 55, 9, 1.2, BONE, 4);
      // The minutes, and the hours.
      p.shadow(100, 104, 38, 3, 2.4).box(66, 67, 68, 36, WALNUT, 1.2, { ink: true }).box(65, 64.5, 70, 3, WALNUT, 5, { ink: true, edge: 1.2 });
      books(p, 69, 131, 83, 3); books(p, 69, 131, 100, 11);
      p.box(67, 83, 66, 2.5, WALNUT, 4.8, { ink: true, edge: 1 }).box(66, 100, 68, 3.5, WALNUT, 4.4, { ink: true, edge: 1 }); for (const x of [65, 131.5]) p.box(x, 67, 3.5, 36, WALNUT, (_, __, u) => 5 - u * 2, { ink: true });
      // The speaking tube. It comes up from a long way down.
      p.pipe([175, -2, 175, 34], BRASS, 7); for (const y of [8, 26]) p.box(170.5, y, 9, 3, BRASS, (_, __, u) => 5.6 - u * 3, { ink: true, edge: 1 });
      p.fall(180, 2, 4, 50, -1.2, 0, true);
      p.fill([172, 34, 178, 34, 180, 38, 185, 45, 186, 50, 164, 50, 165, 45, 170, 38], BRASS, (_, __, u, v) => 5.8 - Math.abs(u - 0.28) * 4.6 - v * 0.4, { ink: true, soft: true, edge: 1 }).oval(175, 49.5, 11, 3.6, BRASS, 4.8, { ink: true, edge: 1.3 }).oval(175, 50, 8.6, 2.5, STUFF.night, 0.4, { edge: -0.6 });
      // Blackened around the mouth of it, where it breathes.
      p.shadow(175, 55, 12, 6, 1.2);
      // A window for the telescope to be pointed away from.
      p.box(282, 11, 36, 38, WALNUT, 4.6, { ink: true, edge: 1.4 });
      const out = new (p.constructor as new (w: number, h: number) => Paint)(28, 30);
      sky(out, 28, 40, { stars: 5, clouds: 1 });
      p.paste(new Uint32Array(out.finish().buffer), out.w, 286, 15);
      const bar = (x: number, y: number, w: number, h: number) => { const q = new (p.constructor as new (w: number, h: number) => Paint)(w, h); q.air('#d0c4c8', '#8878b8').box(0, 0, w, h, WALNUT, 4, { edge: 1.2 }); p.paste(new Uint32Array(q.finish().buffer), q.w, x, y); };
      bar(299, 15, 2, 30); bar(286, 29, 28, 1.5);
      p.box(279, 47.5, 41, 3.5, WALNUT, (_, __, ___, v) => 5.6 - v * 3, { ink: true, edge: 1 });
      // Pointed at the floor. He's looking for the cellar.
      p.shadow(298, 104, 20, 2.6, 2.2);
      for (const x of [285, 297, 311]) p.line([297, 75, x, 104], WALNUT, 1, 4).line([297, 75, x, 104], WALNUT, 4.6, 2);
      p.line([282, 57, 309, 81], BRASS, 0, 11).line([282, 57, 309, 81], BRASS, 3.6, 9).line([283, 55.4, 310, 79.4], BRASS, 6, 3).line([280.6, 59, 307.6, 83], BRASS, 1.8, 2);
      p.line([279, 54.4, 284, 58.8], MAHOGANY, 3.6, 8).line([306, 78, 312, 83.4], BRASS, 1, 14).line([306, 78, 312, 83.4], BRASS, 5, 12).line([311.4, 77.6, 306.6, 84.6], STUFF.glass, 5, 2).ball(297, 73, 3, 3, IRON, { ink: true }, 4);
      // The desk, for a man to sit behind.
      p.shadow(230, 105, 52, 4, 3);
      p.box(186, 79, 88, 25, WALNUT, (_, __, u) => 4.2 - u * 1.2, { ink: true, edge: 1.3, grain: (x, y) => (cloud(x / 2.4, y / 34, 65) > 0.64 ? -0.8 : 0) });
      p.box(214, 84, 32, 20, WALNUT, 2, { edge: -1.4 }).box(216, 86, 28, 18, WALNUT, 3.2, { edge: 1 });
      for (const x of [189, 249]) for (const y of [82.5, 93.5]) p.box(x, y, 22, 9, WALNUT, 2, { edge: -1.3 }).box(x + 1, y + 1, 20, 7, WALNUT, 4.2, { edge: 1.3 }).box(x + 8, y + 3.4, 6, 1.5, BRASS, 5.6, { ink: true });
      p.box(182, 74, 96, 5.5, WALNUT, (x, _, u, v) => 6 - v * 3.2 - u * 0.4 + (cloud(x / 26, 1, 3) > 0.64 ? 0.7 : 0), { ink: true, edge: 1.2 });
      p.fill([200, 76.6, 203, 74.2, 236, 74.2, 238, 76.6], BOTTLE, 4.6, { edge: 1 });
      // A dent, the shape of a forehead. Ink, a pen, a page with only a date on it, and a bell for nobody.
      p.fill([207, 76, 210, 74.4, 224, 74.4, 225, 76], STUFF.paper, 6.4).box(211, 75, 8, 0.5, STUFF.night, 3);
      p.box(188, 67, 7, 7.5, WINE, (_, __, u) => 5.6 - u * 2.6, { ink: true, edge: 1 }).box(189, 65.5, 5, 2, BRASS, 5, { ink: true }).line([192, 66, 196.5, 54], BONE, 6, 2).line([193, 63, 197.5, 54], BONE, 3.4);
      for (let k = 0; k < 8; k++) { const d = (chance(k, 1, 66) - 0.5) * 3; p.fill([244 + d, 74 - k * 1.8, 264.5 + d, 73.6 - k * 1.8, 265 + d, 75.2 - k * 1.8, 244.4 + d, 75.6 - k * 1.8], STUFF.paper, (_, __, u) => 6.4 - u * 2, { ink: k === 0 }).line([244.5 + d, 75 - k * 1.8, 264.5 + d, 74.8 - k * 1.8], STUFF.paper, 2.4); }
      // A green shade, and the only light he trusts.
      p.fill([264, 74.4, 265.5, 72.6, 271.5, 72.6, 273, 74.4], BRASS, 5, { ink: true }).line([268.5, 73, 268.5, 64], BRASS, 5.4, 2);
      p.fill([258, 64.5, 260.5, 59, 264, 57, 273, 57, 276.5, 59, 279, 64.5], GREENWARE, (_, __, u, v) => 6 - Math.abs(u - 0.35) * 3 - v * 0.8, { ink: true, soft: true, edge: 1, glows: true }).box(259, 64, 19, 1.5, STUFF.lamp, (_, __, u) => 6.8 - Math.abs(u - 0.5) * 2, { glows: true }).line([273.5, 65, 273.5, 69], BRASS, 5).dot(273.5, 69.5, BRASS, 7);
      p.lamp(268, 66, 92, '#ffcc60', 0.85, 1, 2.1).lamp(266, 70, 34, '#f4ffb0', 0.45, 0.8, 1).lamp(256, 112, 80, '#ffb648', 0.45, 0.28, 1.2).lamp(300, 30, 36, '#6c88e0', 0.3).lamp(90, 30, 50, '#ffc880', 0.25);
      corners(p, 320, 0.6);
    },
  }],
  live: (l, t) => {
    l.glow(268, 66, 30, '#ffe070', 0.16 + 0.04 * drift(t * 5, 2));
    // The tube breathes out. Then it waits.
    const u = (t * 0.22) % 1;
    for (let i = 0; i < 7; i++) { const v = u - i * 0.03; if (v > 0 && v < 0.5) l.box(171 + i * 1.3 + Math.sin(v * 9 + i) * 2, 52 + v * 24, 1 + v * 5, 1 + v * 2, '#b8b0c8', 0.2 * (1 - v * 2)); }
    dust(l, t, 214, 20, 96, 80, 16, '#ffeeb4');
  },
};
