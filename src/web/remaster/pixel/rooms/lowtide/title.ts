/** The title card: a harbor, and nothing in it but what the sea left behind. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { lighthouse } from './pier.ts';
import { BARN, BRASS, IRON, NAVY, PITCH, ROPE, SEA, SHELL, WEED, WHITEWASH, barnacles, fog, glitter, harborSky, moonOn, mudflats, starfish, weed } from './town.ts';

const MOON = [205, 29] as const;
const LOW = ['#081436', '#10285a', '#1a4680', '#2c6ca2', '#4c9abc', '#82c6cc', '#c0ecdc', '#ffffff'];
const TIDE = ['#2c1420', '#54282c', '#84483a', '#b0704c', '#d49c66', '#eec48c', '#fce8bc', '#fffcf0'];
const RIB = ['#0a1834', '#123052', '#1c4c70', '#2e7088', '#4c969c', '#82c0b0', '#c4e8cc', '#f8fff0'];

/** She's called what the town is. She has been leaning like that since Sunday, and hasn't said anything. */
function trawler(p: Paint): void {
  const at = (q: number[]) => q.map((v, i) => (i % 2 ? 108 + v + q[i - 1] * 0.05 : 232 + v));
  p.shadow(232, 126, 62, 5, 3);
  // Spars and stays.
  p.line(at([8, -36, 20, -70]), PITCH, 0, 7).line(at([8, -36, 20, -70]), PITCH, 5.4, 5).line(at([20, -70, -58, -14]), IRON, 3, 1).line(at([20, -70, 56, -18]), IRON, 3, 1).line(at([20, -70, -12, -38]), IRON, 3, 1).line(at([14, -52, 46, -34]), PITCH, 0, 5).line(at([14, -52, 46, -34]), PITCH, 5, 3);
  // A net on the boom, with a good deal of nothing in it.
  p.fill(at([22, -46, 44, -34, 42, -20, 34, -15, 27, -20, 23, -32]), ROPE, 3.6, { holes: (x, y) => (x + y) % 6 > 1 && (x - y + 600) % 6 > 1 });
  // The wheelhouse.
  p.fill(at([-24, -14, -22, -37, 10, -37, 13, -14]), WHITEWASH, (_, __, u, v) => 5.8 - u * 2 - v, { ink: true, edge: 1.4 }).fill(at([-27, -36, -24, -41, 12, -41, 15, -36]), BARN, (_, __, u) => 5.6 - u * 2, { ink: true, edge: 1.3 });
  for (const x of [-18, -8, 2]) p.fill(at([x, -33, x + 7, -33, x + 7, -25, x, -25]), STUFF.glass, (a, b) => 2 + ((a + b) % 14 < 4 ? 3 : 0), { ink: true });
  p.fill(at([-19, -41, -19, -50, -12, -50, -12, -41]), STUFF.red, (_, __, u) => 5.6 - u * 3, { ink: true, edge: 1 }).oval(232 + 20, 108 - 70 + 1, 1.6, 1.6, STUFF.lamp, 6, { ink: true, glows: true });
  // The hull.
  const hull = at([-66, -21, -40, -14, -4, -11, 30, -13, 60, -20, 52, 2, 40, 14, 24, 19, -28, 19, -46, 8]);
  p.fill(hull, NAVY, (x, y, u, v) => 5.4 - u * 1.8 - v * 1.6 + ((y - x * 0.05) % 13 < 1 ? -1.4 : (y - x * 0.05) % 13 < 2 ? 0.7 : 0) + (cloud(x / 4, y / 12, 6) - 0.5) * 1.2, { ink: true, edge: 1.2 });
  p.fill(at([-51, 2, -28, 3, 10, 4, 52, 1, 40, 14, 24, 19, -28, 19, -46, 8]), BARN, (x, y, u, v) => 5 - u * 1.8 - v * 1.6 + ((y - x * 0.05) % 13 < 1 ? -1.4 : 0) + (cloud(x / 7, y / 5, 4) - 0.5) * 2.4).line(at([-52, 1.6, -28, 2.6, 10, 3.6, 52.6, 0.6]), WHITEWASH, 6, 3);
  for (let i = 0; i < 16; i++) { const x = -48 + chance(i, 1, 7) * 96; const [a, b] = at([x, -9]); p.box(a, b, 1 + chance(i, 2, 7), 5 + chance(i, 3, 7) * 9, BARN, 4.4, { holes: (q, r) => cloud(q / 1.5, r / 8, i) < 0.42 }); }
  p.line(at([-66, -21, -40, -14, -4, -11, 30, -13, 60, -20]), SHELL, 0, 7, { soft: true }).line(at([-66, -21, -40, -14, -4, -11, 30, -13, 60, -20]), SHELL, (x) => 6.8 - (x / S - 170) * 0.014, 4, { soft: true });
  p.text('PERSEVERANCE', 226, 104, SHELL, 5.8, { font: 'say', lean: 0 });
  barnacles(p, 194, 116, 72, 9, 26, 5); weed(p, 180, 96, 6, 22, 3); weed(p, 268, 104, 7, 20, 8);
  for (const d of [-46, 46]) p.line(at([d, -12, d + 1, -5]), IRON, 3, 1).ball(232 + d + 1, 108 + d * 0.05 - 2, 3.4, 4, d < 0 ? STUFF.red : BRASS, { ink: true }, 4.2);
}

export const title: Art = {
  air: 'pier',
  light: { tint: '#ffffff', rim: '#ffffff', from: 1 },
  layers: [{ depth: 1, paint: (p) => {
    harborSky(p, 320, 80, { stars: 1.4, moon: MOON, seed: 5 }); moonOn(p, MOON[0], MOON[1], 17);
    // Headlands, and the town, which would rather not discuss it.
    const top = (x: number) => 79 - 10 * cloud(x / 46, 1, 4) - 12 * Math.exp(-(((x - 320) / 60) ** 2));
    p.box(0, 50, 320, 32, SEA, (x, y) => 2.4 - (y / S - top(x / S)) * 0.1 + (y / S - top(x / S) < 1 ? 1.4 : 0) + (cloud(x / 9, y / 4, 3) - 0.5) * 1.4, { holes: (x, y) => y / S < top(x / S) });
    for (let i = 0; i < 9; i++) { const [x, h, w] = [150 + i * 15.4, 11 + chance(i, 1, 9) * 13, 11 + chance(i, 2, 9) * 4]; p.box(x, 78 - h, w, h + 2, NAVY, (_, __, u) => 2.4 - u * 1.4, { ink: true }).fill([x - 1.5, 78 - h, x + w / 2, 70 - h, x + w + 1.5, 78 - h], NAVY, (_, b, u) => 3.4 - u * 1.8 - (b % 4 === 0 ? 0.8 : 0), { ink: true }); for (const [a, b] of [[2, 3], [w - 5, 3], [2, 9]]) if (chance(i, a + b, 9) > 0.35 && b < h - 3) p.box(x + a, 78 - h + b, 2.5, 3.5, STUFF.lamp, 5.4, { glows: true }); }
    mudflats(p, 320, 79, 136, { moon: MOON[0], seed: 27, wet: 1.5 });
    p.box(140, 79, 150, 1.5, PITCH, 4, { ink: true }); for (let x = 144; x < 290; x += 8) p.box(x, 80, 1.5, 6 + (x % 3), PITCH, 3, { ink: true });
    p.air('#d4e4ea', '#7484c0');
    lighthouse(p, 302, 93, 60, true);
    p.fill([278, 104, 284, 94, 294, 89, 310, 88, 320, 91, 320, 110, 300, 113, 284, 111], SEA, (x, y, u, v) => 4 - v * 2.4 - u * 0.6 + (cloud(x / 9, y / 4, 7) - 0.5) * 3, { ink: true, edge: 1.2, soft: true });
    trawler(p);
    // An anchor that held.
    p.line([38, 126, 64, 128], IRON, 3, 1); starfish(p, 292, 124, 6); starfish(p, 150, 130, 5, BRASS); starfish(p, 20, 128, 5);
    for (let i = 0; i < 16; i++) p.ball(chance(i, 1, 2) * 320, 118 + chance(i, 2, 2) * 16, 1.6, 1, SHELL, { ink: true }, 4.6);
    // The name of it. Water in the first word, and what was under it in the second.
    const DARK = '#050a1c';
    for (const [name, x, y, ramp] of [['low', 76, 33, LOW], ['tide', 76, 89, TIDE]] as const) {
      p.sign(name, x, y, DARK, 0, { fat: 3 }).sign(name, x, y, DARK, 0, { dx: 4, dy: 6, fat: 1 }).sign(name, x, y, ramp, 1.4, { dx: 2, dy: 3, glows: true });
      if (name === 'low') p.sign(name, x, y, ramp, (v, a, b) => 7.2 - v * 4.6 + Math.sin(b * 0.55 + cloud(a / 16, b / 5, 4) * 9) * 0.9, { glows: true });
      else { p.sign(name, x, y, ramp, (v, a, b) => 7 - v * 2.6 + (cloud(a / 9, b / 3, 4) - 0.5) * 2.4 - (b % 9 === 0 ? 0.8 : 0), { glows: true }); p.sign(name, x, y, WEED, (v, a, b) => (v < 0.5 + (cloud(a / 5, 2, 7) - 0.5) * 0.5 ? NaN : 6.4 - v * 3.4 + (cloud(a / 2, b / 6, 9) - 0.5) * 3.4), { glows: true }); }
    }
    const RIBBON = RIB;
    for (const d of [-1, 1]) p.fill([160 + d * 46, 124.5, 160 + d * 62, 124.5, 160 + d * 58, 129, 160 + d * 62, 133.5, 160 + d * 46, 133.5], RIBBON, (_, __, u) => 2.4 - Math.abs(u - 0.5), { ink: true });
    p.box(108, 122, 104, 10, RIBBON, (_, __, ___, v) => 4 - v * 1.6, { ink: true, edge: 1, glows: true }).text('R E M A S T E R E D', 160, 127, ['#7cd0c0', '#d0fff0', '#fbfff8'], 7, { glows: true, shade: 3 });
  } }],
  live: (l, t) => {
    glitter(l, t, 130, 190, 84, 118, 26, MOON[0]);
    const a = t * 0.8; const s = Math.sin(a); l.glow(302, 29, 16, '#fff2b8', 0.4);
    l.beam(302, 27, 302, 31, 302 - s * 300, 42 + Math.abs(Math.cos(a)) * 14, 302 - s * 300, 16 - Math.abs(Math.cos(a)) * 14, '#fff4c0', 0.2);
    // Somebody's home, aboard.
    const u = t % 14; if (u > 8 && u < 12) { const q = Math.sin(((u - 8) / 4) * Math.PI); for (const x of [217, 220]) l.box(x + Math.round((u - 10) * 2) / 2, 79, 1, 1, '#d8ff9c', q); }
    l.dot(252, 39, '#fff6c0', 0.6 + 0.4 * drift(t * 3, 2), 2);
    fog(l, t, 320, 76, 22, 0.22, 'title');
  },
};
