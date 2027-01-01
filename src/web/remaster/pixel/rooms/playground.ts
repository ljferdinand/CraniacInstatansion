/** The playground under the screen: 480 by 136, floodlit until somebody finds the breaker. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, planks, rough } from '../paint.ts';
import { type Live, drift } from '../live.ts';
import { type Art, fence, grass, hills, signpost, sky, trees } from './art.ts';

const FAR = ['#151440', '#1c1a4c', '#242058', '#2e2766', '#3a3074', '#4c3c86', '#65509a', '#8a6cac'];
const MID = ['#0e0f30', '#14153c', '#1a1b48', '#222352', '#2c2d60', '#3a3c70', '#4e5284', '#6c74a0'];
const NEAR = ['#090b22', '#0d122e', '#121a3a', '#192644', '#22344e', '#2f4858', '#446462', '#6a8a70'];
const LAWN = ['#0c1a30', '#12283c', '#1a3a46', '#26504c', '#386a50', '#548654', '#7ca65c', '#b4cc74'];
const ORANGE = ['#3a1426', '#641f2c', '#90342e', '#bc5232', '#e07a3c', '#f4a050', '#fcc878', '#fff0b4'];

const bar = (p: Paint, x1: number, y1: number, x2: number, y2: number, stuff: Stuff, wide = 4) => void p.line([x1, y1, x2, y2], stuff, 0, wide + 2).line([x1, y1, x2, y2], stuff, 3.4, wide).line([x1 + wide / 4, y1, x2 + wide / 4, y2], stuff, 2.2, Math.max(1, wide >> 1)).line([x1 - wide / 5, y1, x2 - wide / 5, y2], stuff, 6, 1);
function swings(p: Paint): void {
  p.shadow(118, 104, 70, 5, 2);
  bar(p, 56, 102, 68, 36, STUFF.red);
  bar(p, 84, 102, 71, 36, STUFF.red);
  bar(p, 152, 102, 165, 36, STUFF.red);
  bar(p, 180, 102, 168, 36, STUFF.red);
  p.box(63, 33, 110, 4.5, STUFF.red, (_, __, ___, v) => (v < 0.25 ? 6.4 : v < 0.6 ? 4.4 : 2.2), { ink: true, grain: rough(0.8, 4, 4) });
  for (const x of [69, 167]) p.ball(x, 35.2, 3.6, 3.6, STUFF.gold, { ink: true });
  for (const x of [92, 107, 132, 147]) p.box(x - 1, 36.5, 2.5, 2.5, STUFF.chrome, 4, { ink: true });
}

function slide(p: Paint): void {
  p.shadow(405, 104, 56, 5.5, 2.2);
  for (let y = 47; y < 101; y += 6.5) p.box(366, y, 17, 2, STUFF.teal, (_, b) => 6 - (b & 3) * 1.4, { ink: true });
  for (const x of [366, 382]) bar(p, x, 40, x, 102, STUFF.teal, 4);
  bar(p, 418, 92, 410, 103, STUFF.teal, 3);
  bar(p, 444, 98, 444, 104, STUFF.teal, 3);
  // His tongue.
  const tongue = [384, 47, 397, 45, 403, 54, 410, 67, 421, 85, 434, 93, 450, 94.5, 452, 98, 450, 101, 433, 101, 414, 95, 402, 77, 393, 58];
  p.fill(tongue, STUFF.red, (x, y) => 4.4 + (x / S - y / S - 331) * 0.055, { soft: true, ink: true, edge: 1.5 });
  p.line([392, 51, 402, 67, 413, 86, 430, 96.5, 447, 98], STUFF.red, 2, 3, { soft: true }).line([391, 52, 401, 68, 412, 87, 429.5, 97.5], STUFF.red, 6, 1, { soft: true });
  // A face that seemed like a good idea to somebody.
  for (const d of [-1, 1]) for (const [dx, dy, r] of [[16, -7, 5.5], [20, -1, 5.5], [18, -13, 5], [21, 5, 4.4]]) p.ball(374 + d * dx, 32 + dy, r, r, ORANGE, { ink: true, grain: (x, y) => (chance(x >> 1, y >> 1, 6) - 0.5) * 2 });
  p.fill([374, 16, 386, 19, 392, 29, 391, 42, 384, 51, 374, 53.5, 364, 51, 357, 42, 356, 29, 362, 19], STUFF.paper, (_, __, u, v) => 5.8 - u * 1.8 - v * 0.8, { soft: true, ink: true, grain: (x, y) => (cloud(x / 5, y / 4, 8) > 0.78 ? -1.6 : 0) });
  p.fill([365.5, 20, 374, 4, 382.5, 20, 374, 22], STUFF.purple, (x, y, u) => 5.4 - u * 2.6 + ((x + y * 2) % 14 < 3 ? 1.4 : 0), { ink: true }).ball(374, 4.5, 2.6, 2.6, STUFF.gold, { ink: true });
  for (const x of [366.5, 381.5]) {
    p.fill([x - 4, 25, x, 20, x + 4, 25, x, 37], STUFF.glass, 4.4).oval(x, 29, 3.6, 4.4, STUFF.paper, 6.4, { ink: true }).oval(x + 0.5, 30, 1.9, 2.6, STUFF.night, 0).box(x - 0.5, 28.5, 1, 1, STUFF.paper, 7);
    p.line([x - 3.5, 23.2, x, 21.6, x + 3.5, 23.2], STUFF.night, 1, 2);
  }
  for (const x of [361.5, 386.5]) p.oval(x, 39, 2.8, 2.2, ['#d87a78', '#f0a098'], 4);
  p.ball(374, 36, 4.2, 3.8, STUFF.red, { ink: true }, 4).box(372.5, 33.5, 1.5, 1, STUFF.red, 7);
  p.fill([361, 39.5, 367, 42, 374, 43, 381, 42, 387, 39.5, 384, 47.5, 374, 51.5, 364, 47.5], STUFF.brick, 0.6, { soft: true, ink: true }).fill([367, 48.5, 374, 46.5, 381, 48.5, 374, 51], STUFF.red, 3.6, { soft: true });
  for (let k = 0; k < 7; k++) { const x = 364.5 + k * 2.75; p.box(x, 41.6 + Math.sin(((k + 0.5) / 7) * Math.PI) * 1.4, 2.5, 3 - (k === 2 ? 1.5 : 0), STUFF.cream, 5.4 - (k & 1), { edge: 1 }); }
}

const pole = (p: Paint, on: boolean) => {
  p.shadow(223, 101, 12, 2.8, 2.2).box(220, 12, 5.5, 90, STUFF.steel, (_, __, u) => 5.6 - u * 4, { ink: true }).box(217, 98, 11.5, 4, STUFF.steel, (_, __, u) => 5 - u * 3, { ink: true, edge: 1 });
  p.line([223, 15, 262, 13], STUFF.steel, 0.4, 5).line([223, 14.7, 262, 12.7], STUFF.steel, 4, 3).line([223, 24, 236, 14], STUFF.steel, 2, 2);
  p.fill([252, 9.5, 277, 8.5, 281.5, 19, 248.5, 20], STUFF.steel, (_, __, u, v) => 5 - u * 2 - v, { ink: true, edge: 1.3 }).fill([250, 19.5, 280, 18.5, 276, 23.5, 254, 24], on ? STUFF.lamp : STUFF.glass, (_, __, ___, v) => (on ? 7 : 2.4) - v * 0.6, { ink: true, glows: on });
};

const swing = (l: Live, x: number, y: number, by: number) => {
  for (const d of [0, 15]) { const n = Math.round(y - 38); for (let k = 0; k < n * 2; k++) { const u = k / (n * 2); l.dot(x + d + by * u, 38 + u * n, k % 3 === 0 ? '#3a3e5a' : '#b2bcc8'); } }
  l.put('seat', 90, 82, 20, 5, (p) => { p.air('#ccd0f0', '#8a8cd8'); p.box(90.5, 82.5, 19, 3, STUFF.wood, (_, __, ___, v) => 6 - v * 3, { ink: true }); }, { dx: x + by - 92, dy: y - 82 });
};

export const playground: Art = {
  air: 'outdoors',
  light: { tint: '#c4c8ee', shade: '#8688d6', rim: '#ffe6a4', from: 1, ground: 0.5 },
  lamps: [{ x: 265, y: 70, r: 120, color: '#ffe8a0', power: 0.9 }],
  layers: [
    { depth: 0.25, paint: (p, w) => { sky(p, w, 94, { moon: [330, 18, 6] }); hills(p, w, 93, FAR, 27, 19, 10); } },
    { depth: 0.55, paint: (p, w) => { hills(p, w, 94, MID, 18, 14, 14); trees(p, w, 96, 31, MID, 52, { mid: 3.4 }); } },
    {
      depth: 1,
      paint: (p, w) => {
        p.air('#c4c4f0', '#8886d4');
        trees(p, w, 94, 17, NEAR, 61, { mid: 3.2, pines: 0.6 });
        fence(p, 0, w, 92);
        p.box(0, 91, w, 45, LAWN, (x, y, _, v) => 3.2 - v * 0.5 + (cloud(x / (26 + v * 50), y / (4 + v * 9), 5) - 0.5) * 3.2 + (chance(x, y >> 1, 4) - 0.5) * 1.5);
        // Bare earth where feet drag.
        for (const [x, rx, ry] of [[99, 19, 3.6], [139, 18, 3.4], [442, 20, 4], [374, 13, 3]]) p.fill([x - rx, 104 - ry, x + rx, 104 - ry, x + rx, 104 + ry, x - rx, 104 + ry], STUFF.oldWood, (a, b, _, v) => 3 + v + (cloud(a / 9, b / 2, 7) - 0.5) * 2, { holes: (a, b) => Math.hypot((a / S - x) / rx, (b / S - 104) / ry) + (chance(a >> 1, b, 5) - 0.5) * 0.3 > 0.92 });
        grass(p, 0, w, 95, 7, 4, LAWN, 2.8);
        // Tufts, bigger as they come closer, and flowers that nobody planted.
        for (let i = 0; i < 300; i++) {
          const [x, v] = [chance(i, 1, 17) * w, chance(i, 2, 17)];
          const y = 97 + v * 38;
          const t = 4.4 + chance(i, 3, 17) * 1.8;
          for (const [d, h] of [[-1.5, 0.6], [-0.5, 1], [0.5, 0.8], [1.5, 0.5]]) for (let k = 0; k < (2.5 + v * 5) * h; k++) p.px(Math.round(x * S + d * (1 + (k * v) / 3)), Math.round(y * S) - k, LAWN, t - 1.5 + k * 0.4);
          p.px(Math.round(x * S), Math.round(y * S) + 1, LAWN, 1);
          if (i % 17 === 0) p.px(Math.round(x * S), Math.round(y * S - 5 - v * 4), i % 34 ? STUFF.gold : STUFF.paper, 6).px(Math.round(x * S) + 1, Math.round(y * S - 5 - v * 4), i % 34 ? STUFF.gold : STUFF.paper, 5);
        }
        signpost(p, 4, 57, 'LOT', 98, -1);
        swings(p);
        pole(p, true);
        // The back of the screen starts here, and so does the way round it.
        p.box(451, 13, 36, 88, STUFF.oldWood, 3.4, { ink: true, edge: 1.2, grain: planks(14, 3) }).box(458, 48, 30, 54, STUFF.wood, 2, { ink: true, edge: 1.2 }).box(461, 51, 30, 51, STUFF.night, (_, __, ___, v) => 0.6 + v * 1.4);
        p.fill([437, 32, 478, 31, 478, 44, 437, 45], STUFF.cream, (x, y) => 4.4 + (cloud(x / 22, y / 1.5, 31) > 0.66 ? -1.2 : 0), { edge: 1.3, ink: true }).text('BACK', 457.5, 38, STUFF.brick, 0.6);
        slide(p);
        // A ball, and a pail.
        p.shadow(303, 127.6, 13, 2.6, 2.2).ball(302, 118, 9.5, 9.5, STUFF.gold, { ink: true });
        p.fill([293, 115, 302, 118.6, 311, 115, 311, 119.5, 302, 123, 293, 119.5], STUFF.red, (_, __, u, v) => 4.6 - u * 2 - v * 0.6, { soft: true, holes: (x, y) => Math.hypot(x / S - 302, y / S - 118) > 9.3 }).oval(299, 112.5, 1.6, 1, STUFF.gold, 7);
        p.shadow(348, 126, 8, 1.8, 2).fill([342, 116, 353, 115.5, 351.5, 125.5, 344, 126], STUFF.glass, (_, __, u) => 5.6 - u * 2.6, { ink: true, edge: 1 }).oval(347.5, 116, 5.5, 1.3, STUFF.glass, 2, { ink: true }).line([342.5, 115, 344, 110, 347.5, 108.5, 351.5, 110, 353, 115], STUFF.chrome, 5, 1, { soft: true });
        p.fill([356, 127, 363, 123.5, 365, 124.5, 359, 128.5], STUFF.red, 4.4, { ink: true, edge: 1 });
        p.lamp(265, 106, 120, '#ffe49a', 1.05, 0.3, 2.4).lamp(265, 40, 90, '#ffe49a', 0.24);
      },
    },
  ],
  objects: {
    // Without the floodlight everything goes blue, and further away.
    darkness: (p) => { pole(p, false); },
    fireflies: () => undefined,
  },
  live: (l, t, on) => {
    swing(l, 92, 82, Math.sin(t * 1.5) * 3);
    swing(l, 132, 78, Math.sin(t * 1.5 + 1.1) * 1.6);
    if (on.darkness) {
      l.g.globalCompositeOperation = 'multiply';
      l.box(0, 0, 480, 136, '#6a70b8');
      l.g.globalCompositeOperation = 'source-over';
      if (on.fireflies) for (let i = 0; i < 19; i++) {
        const [x, y] = [268 + Math.sin(t * (0.5 + (i % 5) * 0.13) + i * 2.1) * 26, 62 + Math.cos(t * (0.42 + (i % 4) * 0.15) + i * 1.7) * 19];
        const lit = Math.max(0, Math.sin(t * (1.6 + (i % 3) * 0.4) + i * 2.6));
        l.glow(x, y, 8, '#c8ff50', 0.8 * lit).dot(x, y, lit > 0.2 ? '#fbffcc' : '#59663a').dot(x + 0.5, y, lit > 0.2 ? '#dcff6a' : '#3a4430').dot(x, y + 0.5, '#4a4030');
      }
      return;
    }
    const strong = drift(t * 9, 21) > 0.85 ? 0.7 : 1;
    for (let k = 0; k < 5; k++) l.beam(253 + k * 4.8, 23.5, 258 + k * 4.8, 23.5, 228 + k * 24.4 + 24, 108, 204 + k * 24.4, 108, '#ffe69a', (0.1 + 0.05 * (2 - Math.abs(k - 2))) * strong);
    l.glow(265, 21, 30, '#fff0b0', 0.8 * strong);
    for (let i = 0; i < 7; i++) { const [x, y] = [265 + Math.sin(t * (2 + i * 0.4) + i * 2) * 13, 30 + Math.cos(t * (2.7 + i * 0.3) + i) * 7]; l.dot(x, y, '#ffffff'); if (Math.floor(t * 20 + i) % 2) l.dot(x - 0.5, y - 0.5, '#e8d0a0').dot(x + 0.5, y - 0.5, '#e8d0a0'); }
  },
};
