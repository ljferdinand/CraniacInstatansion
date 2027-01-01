/** The harbor floor: 640 by 136. A week ago it was forty feet down. */
import { type Paint, S, STUFF, chance, cloud, rough } from '../../paint.ts';
import { type Live } from '../../live.ts';
import type { Light } from '../../../roto/figure.ts';
import { type Art, haze } from '../art.ts';
import { standing } from './things.ts';
import { BARN, BRASS, DRIFT, IRON, MUD, NAVY, PITCH, POOL, ROPE, SEAGREEN, SHELL, WEED, WHITEWASH, barnacles, fog, glitter, harborSky, moonOn, mudflats, notice, post, starfish, weed } from './town.ts';

export const BELOW: Light = { tint: '#c2dcde', shade: '#5f78ac', rim: '#c8f6e0', from: 1, ground: 0.5 };
const GROUND = 102;
const RED = ['#14061a', '#280c20', '#441626', '#66222a', '#883634', '#a8503e', '#cc7a54', '#f0b684'];
/** Rock and reef against the sky, with something growing on it. */
export function reefs(p: Paint, w: number, base: number, tall: number, seed: number, tone = 2): void {
  const top = (x: number) => base - tall * (0.15 + 0.85 * haze(x / 60, 1, seed)) * (0.5 + 0.5 * cloud(x / 150, 4, seed + 2));
  p.box(0, base - tall, w, tall + 2, ['#0a1226', '#101c34', '#182a42', '#22384e', '#30505c', '#48706c', '#74987c', '#b0c498'], (x, y) => tone + 1.4 - (y / S - top(x)) * 0.16 + (cloud(x / 7, y / 3, seed) - 0.5) * 2.4 + (y / S - top(x) < 1 ? 1.6 : 0), { holes: (x, y) => y / S < top(x) });
}
/** A puddle with the sky in it. */
export function still(p: Paint, x: number, y: number, rx: number, ry: number): void {
  p.oval(x, y + 0.5, rx + 1.5, ry + 1, MUD, (_, __, ___, v) => 1.6 + v * 3.4).oval(x, y, rx, ry, POOL, (a, b, _, v) => 2 + v * 2.6 + (cloud(a / 26, b / 1.4, Math.round(x)) > 0.62 ? 1.8 : 0), { glows: true, ink: true });
}
const planks = (p: Paint): void => {
  p.tone([139, 53, 168, 52, 169, 85, 140, 86], -1.4);
  for (const [a, b, c, d] of [[137, 54, 168, 58], [136, 63, 167, 65], [138, 73, 168, 74], [137, 83, 167, 81]]) p.fill([a, b, c, d, c, d + 8, a, b + 8], STUFF.wood, (x, y, u, v) => 5.2 - u - v * 1.2 + (cloud(x / 20, y / 1.6, a + b) > 0.64 ? -1 : 0), { ink: true, edge: 1 }).oval(a + 2.5, b + 4, 0.8, 0.8, IRON, 5, { ink: true }).oval(c - 2.5, d + 4, 0.8, 0.8, IRON, 5, { ink: true });
  for (const q of [[138, 56, 166, 86], [166, 55, 139, 87]]) p.line(q, STUFF.wood, 0, 9).line(q, STUFF.wood, (a, b) => 5.4 + (cloud(a / 9, b / 9, 4) - 0.5) * 2, 7);
};
function chest(p: Paint, open: boolean): void {
  p.shadow(336, 105, 28, 3, 2.6);
  if (open) {
    p.fill([313, 84, 311, 64, 316, 58, 356, 58, 361, 64, 359, 84], PITCH, (_, __, u, v) => 4.6 - u - v * 1.6, { ink: true, edge: 1.4, grain: rough(1, 5) }).fill([316, 82, 315, 66, 319, 61.6, 353, 61.6, 357, 66, 356, 82], BARN, (x, _, u) => 3.6 - u + Math.sin(x * 0.5) * 0.7, { edge: -1 });
    for (const x of [320, 348]) p.box(x, 58, 4, 25, IRON, 4, { ink: true });
    p.fill([312, 82, 360, 82, 358, 89, 314, 89], STUFF.night, 0.6, { ink: true });
  } else {
    p.fill([311, 84, 312, 77, 317, 72, 355, 72, 360, 77, 361, 84], PITCH, (_, __, u, v) => 5.8 - u - v * 1.6, { ink: true, edge: 1.4, grain: rough(1, 5) });
    for (const x of [318, 350]) p.fill([x, 84, x + 0.4, 72, x + 4.4, 72, x + 4.6, 84], IRON, (_, __, ___, v) => 6 - v * 2.4, { ink: true });
  }
  p.box(312, 85, 48, 19, PITCH, (x, _, u, v) => 5 - u * 1.2 - v * 1.4 + (x % 15 === 0 ? -1.4 : 0), { ink: true, edge: 1.2, grain: rough(1, 6) }); for (const x of [318, 350]) p.box(x, 85, 4.6, 19, IRON, (_, __, u) => 5.6 - u * 2, { ink: true }); p.box(310.5, 83.5, 51, 2.5, IRON, 5.4, { ink: true, edge: 1 });
  p.box(332, 82, 8, 9, BRASS, (_, __, u, v) => 6 - u * 1.6 - v, { ink: true, edge: 1.2 }).oval(336, 85.6, 1, 1, STUFF.night, 0).box(335.5, 86, 1, 2.5, STUFF.night, 0);
  barnacles(p, 313, 92, 20, 11, 7, 2); weed(p, 358, 83, 4, 16, 3);
}
const stones = (p: Paint, path: number[][]): void => { for (const [i, [x, y, w]] of path.entries()) p.shadow(x + 0.6, y + 1.6, w * 0.6, 1.4, 2).fill([x - w / 2, y, x - w * 0.36, y - 1.6, x + w * 0.4, y - 1.8, x + w / 2, y + 0.4, x + w * 0.34, y + 2, x - w * 0.4, y + 1.8], i % 2 ? DRIFT : SHELL, (_, __, u, v) => 6.4 - u * 1.2 - v * 2, { ink: true, edge: 1 }); };

export const harborFloor: Art = {
  air: 'floor', light: BELOW, lamps: [{ x: 440, y: 20, r: 120, color: '#c8f0d8', power: 0.25 }],
  layers: [
    { depth: 0.4, paint: (p, w) => { harborSky(p, w, 76, { stars: 1.3, moon: [300, 24], seed: 41 }); moonOn(p, 300, 24, 11); } },
    { depth: 0.7, paint: (p, w) => reefs(p, w, 80, 34, 9, 1.6) },
    { depth: 1, paint: (p) => {
      p.air('#d0e4de', '#6a7cb8');
      mudflats(p, 640, 74, 136, { moon: 440, seed: 14, wet: 1.4 });
      reefs(p, 640, 80, 14, 15, 2.6);
      // Somebody's whole history, lying about: tires, an anchor, a shopping cart from a store in another state.
      p.line([398, 66, 388, 101], IRON, 0, 7).line([398, 66, 388, 101], IRON, 4.6, 5).line([389, 70, 406, 75], IRON, 0, 6).line([389, 70, 406, 75], IRON, 5, 4).line([372, 90, 376, 99, 388, 103, 400, 100, 406, 92], IRON, 0, 7, { soft: true }).line([372, 90, 376, 99, 388, 103, 400, 100, 406, 92], IRON, 4.4, 5, { soft: true }).oval(399.4, 62, 4, 4, IRON, 4, { ink: true }).oval(399.4, 62, 2, 2, NAVY, 3); weed(p, 396, 74, 6, 20, 4); weed(p, 376, 92, 3, 10, 9); p.fall(370, 102, 40, 4, -1.6);
      for (const [x, y, r] of [[420, 104, 8], [574, 106, 7]]) p.shadow(x, y + 3, r + 3, 2, 2).oval(x, y, r, r * 0.5, STUFF.rubber, (_, __, u, v) => 5 - u * 1.6 - v * 2, { ink: true, edge: 1 }).oval(x, y - 0.6, r * 0.5, r * 0.22, POOL, 4, { glows: true, ink: true });
      // Her. She was always smaller from above.
      const at = (v: number, side: -1 | 1) => (side < 0 ? 60 + v * v * 26 : 230 - v ** 3 * 34);
      const edge: number[] = []; for (let k = 0; k <= 10; k++) edge.push(at(k / 10, -1), (k / 10) * 104); for (let k = 10; k >= 0; k--) edge.push(at(k / 10, 1), (k / 10) * 104);
      p.shadow(150, 106, 88, 5, 2.8).fill(edge, NAVY, (x, y, u) => 4.4 - u * 2.2 + (y % 26 === 24 ? -1.5 : y % 26 === 25 ? 0.9 : 0), { ink: true, grain: rough(0.8, 3) });
      const within = (x: number, y: number) => { const v = y / S / 104; return x / S < at(v, -1) + 0.5 || x / S > at(v, 1) - 0.5; };
      p.box(56, 0, 180, 24, WHITEWASH, (x, y, u) => 5.6 - u * 2 + (y % 24 === 22 ? -1.4 : y % 24 === 23 ? 0.8 : 0) + (cloud(x / 3, y / 30, 5) > 0.7 ? -1 : 0), { holes: within }).box(56, 24, 180, 4.5, RED, (_, __, u, v) => 6 - u * 2 - v, { holes: within }).box(56, 68, 180, 37, RED, (x, y, u, v) => 4.4 - u * 2.2 - v * 1.4 + (y % 26 === 24 ? -1.4 : y % 26 === 25 ? 0.9 : 0) + (cloud(x / 6, y / 5, 7) - 0.5) * 2, { holes: within }).box(56, 67, 180, 1, SHELL, (_, __, u) => 5 - u * 3, { holes: within });
      p.sign('perseverance', 146, 13.5, NAVY, 1.4);
      // Rust, weeping, from everything that was ever bolted to her.
      for (let i = 0; i < 20; i++) { const x = 70 + chance(i, 1, 6) * 150; const y = 27 + chance(i, 2, 6) * 30; p.box(x, y, 1 + chance(i, 3, 6) * 2, 8 + chance(i, 4, 6) * 22, BARN, (a, b, _, v) => 4 - v * 2.4, { holes: (a, b) => cloud(a / 1.5, b / 9, i) < 0.4 }); }
      barnacles(p, 88, 76, 104, 26, 60, 4); weed(p, 96, 70, 10, 24, 8); weed(p, 186, 70, 9, 30, 12); weed(p, 210, 66, 5, 18, 5);
      // And the hole. It went in, whatever it was.
      p.fill([140, 62, 145, 58, 149, 54, 153, 56, 159, 54, 164, 60, 169, 66, 166, 74, 168, 80, 160, 84, 152, 82, 146, 85, 139, 78, 141, 71, 136, 66], STUFF.wood, 5.4, { ink: true }).fill([143, 64, 149, 57.6, 158, 57.4, 164.6, 65.6, 163, 74, 158, 81, 148, 81, 142.6, 74], STUFF.night, (_, __, u, v) => 0.4 + v * 0.6, { edge: -1 });
      for (const l of [[143, 60, 137, 50, 139, 45], [165, 60, 173, 52, 180, 50], [166, 80, 174, 88], [141, 80, 134, 89]]) p.line(l, STUFF.night, 0, 3).line(l.map((v, i) => (i % 2 ? v : v + 1)), STUFF.wood, 4.4, 1);
      p.line([147, 62, 148, 80], PITCH, 3, 3).line([158, 60, 157, 80], PITCH, 3, 3);
      // The pier, from below, and the ladder down.
      for (const x of [0, 46]) { p.shadow(x + 5, 106, 10, 2.4, 2.4); post(p, x, 0, 10, 106, DRIFT, 3.9).box(x, 46, 10, 60, WEED, (a, b, u, v) => 3.4 - u * 2 + v, { holes: (a, b) => cloud(a / 3, b / 9, x) * 104 + 20 > b / S }); barnacles(p, x + 1, 64, 8, 36, 16, x + 3); weed(p, x + 5, 60, 6, 26, x + 2); }
      p.box(0, 0, 62, 11, DRIFT, (x, y, _, v) => 4.6 - v * 2 + (x % 34 === 0 ? -2 : 0) + (cloud(x / 20, y / 1.6, 2) > 0.64 ? -1 : 0), { ink: true }).fall(0, 11, 60, 9, -2, 0);
      for (const x of [17, 37]) p.line([x, 8, x, 105], IRON, 0, 5).line([x, 8, x, 105], STUFF.chrome, (_, b) => 5 - b * 0.011, 3); for (let y = 15; y < 104; y += 9) p.box(17, y, 20, 2, STUFF.chrome, (_, __, u, v) => 6 - v * 3 - y * 0.018, { ink: true });
      // A sandwich. It is on a string, and the string goes up.
      p.line([252.5, 0, 252.5, 46], SHELL, 5, 1).line([252.5, 46, 249, 48.4], SHELL, 5, 1).fill([243, 50, 252, 46.4, 262, 50, 262, 52, 243, 52], ROPE, (_, __, u, v) => 6.6 - u - v, { ink: true }).fill([241.6, 52, 263, 52, 261, 54, 258, 53, 254, 54.6, 249, 53, 245, 54.4], STUFF.leaf, 6, { ink: true }).box(243, 54, 19, 1.5, STUFF.red, 5.4).box(243, 55.5, 19, 1, STUFF.lamp, 5).box(242.6, 56.4, 20, 3.2, ROPE, (_, __, u, v) => 5.6 - u - v, { ink: true }).line([252.5, 59.6, 252.5, 62, 255, 63.4, 256.4, 61], STUFF.chrome, 6, 1);
      // A pool the sea forgot. It is very still.
      still(p, 276, 114, 28, 5.4); still(p, 428, 126, 20, 3); starfish(p, 380, 118, 5); starfish(p, 184, 125, 5); starfish(p, 456, 124, 4, BRASS); starfish(p, 300, 107, 3, STUFF.purple);
      chest(p, false);
      for (const [x, n, h, s] of [[300, 7, 24, 3], [236, 8, 34, 5], [368, 6, 16, 7], [466, 8, 30, 9], [548, 6, 22, 11]]) weed(p, x, 104, n, h, s, -1);
      // A rowboat, tied to nothing much.
      p.shadow(506, 105, 36, 3, 2.6).fill([479, 82, 484, 79, 528, 79, 533, 82], PITCH, 3, { ink: true }).fill([484, 80.4, 528, 80.4, 526, 82, 486, 82], STUFF.wood, 5).fill([473, 81, 539, 81, 532, 97, 524, 104, 488, 104, 480, 97], SEAGREEN, (x, y, u, v) => 5.2 - u * 1.6 - v * 1.4 + (y % 15 === 12 ? -1.6 : y % 15 === 13 ? 0.9 : 0), { ink: true, edge: 1, grain: rough(1, 4) }).box(472, 80, 68, 3, SHELL, (_, __, u, v) => 6 - u - v * 2, { ink: true }).text('DORIS', 506, 90, SHELL, 5.4, { font: 'say' });
      p.line([538, 82, 548, 92, 556, 94, 562, 97], ROPE, 5, 2, { soft: true }); post(p, 560, 94, 5, 13, DRIFT, 4); p.line([486, 76, 530, 72], STUFF.wood, 0, 4).line([486, 76, 530, 72], STUFF.wood, 5.4, 2).fill([530, 69.6, 542, 70, 542, 73, 530, 74], STUFF.wood, 5, { ink: true });
      // Where the mud turns serious.
      const sink = (x: number, y: number) => (x / S - (606 - (y / S - 100) * 0.55)) / 9;
      p.box(560, 84, 80, 52, MUD, (x, y) => { const d = Math.min(1, sink(x, y)); const r = Math.sin(y * 0.5 + cloud(x / 22, y / 7, 6) * 11); return 2.1 - d * 0.7 + r * 0.85 + (r > 0.9 ? 1.8 : 0); }, { holes: (x, y) => sink(x, y) + (cloud(x / 9, y / 5, 3) - 0.5) * 1.4 < 0 });
      for (const [x, y, r] of [[622, 96, 4], [610, 112, 5], [630, 122, 6], [598, 129, 4]]) p.oval(x, y, r, r * 0.42, MUD, (_, __, ___, v) => 3.6 - v * 2, { ink: true }).oval(x, y - 0.6, r * 0.5, r * 0.18, POOL, 5, { glows: true });
      p.fill([628, 110, 630, 101, 633, 99, 636, 101, 636, 110], STUFF.rubber, 4, { ink: true, edge: 1 }).oval(632.6, 100, 3, 1.1, STUFF.night, 0);
      p.shadow(580, 108, 8, 2, 2); post(p, 578, 82, 4, 26, DRIFT, 4.2); notice(p, 558, 60, 45, 25).text('DEEP', 580.5, 67, STUFF.red, 2.6, { font: 'big' }).text('MUD', 580.5, 78, STUFF.red, 2.6, { font: 'big' });
      for (let i = 0; i < 34; i++) { const [x, y] = [60 + chance(i, 1, 12) * 560, 108 + chance(i, 2, 12) * 26]; if (i % 3) p.ball(x, y, 1.6, 1, SHELL, { ink: true }, 4.6); else p.fill([x - 2, y + 1, x, y - 1.4, x + 2, y + 1], SHELL, (a) => 5 - (a % 3 === 0 ? 2 : 0), { ink: true }); }
      p.wash('#040a1c', (_, y) => 0.45 * Math.max(0, (y - 118) / 30));
    } },
  ],
  objects: {
    hole: (p) => planks(p),
    seaChest: (p) => chest(p, true),
    ...standing(['bikePump', 'bellows', 'teapot', 'pogoStick', 'wobblyStool', 'postcard', 'conch', 'bathMat'], 336, 76),
    deepMud: (p) => stones(p, [[598, 130, 20], [606, 122, 18], [611, 114, 16], [617, 107, 14], [622, 101, 12], [627, 95.6, 10], [631, 91, 8], [634, 87, 7]]),
  },
  live: (l, t) => {
    glitter(l, t, 0, 640, 84, 130, 46, 440); drip(l, t, 250, 0); drip(l, t, 52, 1); drip(l, t, 110, 2);
    l.box(252, 46 + Math.round(Math.sin(t * 0.7)), 0.5, 0.5, '#fff');
    // Every so often the pool is looked through, from the other side.
    const q = t % 21; if (q < 2.4) { const a = Math.sin((q / 2.4) * Math.PI); l.glow(276, 114, 15, '#d8ff9c', a * 0.45, 0.3); l.box(271, 113.4, 2.5, 1, '#f4ffc0', a).box(279, 113.4, 2.5, 1, '#f4ffc0', a); }
    for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i * 0.27) % 1; const [x, y] = [[622, 96], [610, 112], [630, 122], [598, 129]][i]; if (u < 0.6) l.box(x - u * 3, y - 1 - u * 2, u * 6, 1 + u * 3, '#6e6058').box(x - u * 2, y - 1 - u * 2, 1, 0.5, '#dccfa8'); }
    const c = (t * 5) % 300; for (const k of [0, 1]) { const x = 640 - ((c + k * 150) % 300); const y = 118 + k * 9; l.box(x, y, 4, 2, '#a8402c').box(x - 1, y - 1 - (Math.floor(t * 8 + k) % 2) * 0.5, 1.5, 1.5, '#d8603c').box(x + 3.5, y - 1 - (Math.floor(t * 8 + k + 1) % 2) * 0.5, 1.5, 1.5, '#d8603c').dot(x + 1, y - 0.5, '#fff').dot(x + 2.5, y - 0.5, '#fff'); }
    fog(l, t, 640, 62, 22, 0.22, 'seabed');
  },
  over: (l, t) => fog(l, t + 40, 640, 112, 26, 0.12, 'seabed near'),
};
/** Whatever is still coming off everything. */
export function drip(l: Live, t: number, x: number, i: number): void { const u = (t * 0.6 + i * 0.37) % 1; if (u < 0.5) l.box(x, 62 + u * u * 160, 0.5, 1.5, '#b8e8dc', 0.9); }
