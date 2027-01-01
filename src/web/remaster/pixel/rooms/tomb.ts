/** Inside the film: 320 by 136, in black and white, with weather on the negative. */
import { type Paint, S, type Stuff, chance, cloud, rough } from '../paint.ts';
import { drift } from '../live.ts';
import type { Art } from './art.ts';

const g = (...v: number[]) => v.map((n) => `#${Math.round(n * 255).toString(16).padStart(2, '0').repeat(3)}`);
const STONE: Stuff = g(0.03, 0.09, 0.17, 0.28, 0.42, 0.58, 0.76, 0.95);
const DEEP: Stuff = g(0.01, 0.04, 0.08, 0.14, 0.22, 0.32, 0.46, 0.62);
const PALE: Stuff = g(0.1, 0.24, 0.4, 0.56, 0.72, 0.86, 0.95, 1);

const column = (p: Paint, x: number) => {
  p.shadow(x + 14, 101, 28, 5, 2.6);
  p.box(x, 0, 28, 98, STONE, (_, _y, u) => 6.4 - u * 5 + (Math.abs(((u * 6) % 1) - 0.5) < 0.16 ? -1.5 : 0), { ink: true, grain: rough(0.7, 6, x) });
  for (const y of [34, 66]) p.box(x, y, 28, 0.5, STONE, 1);
  for (const [y, h] of [[1, 11], [90, 12]]) p.fill([x - 4, y, x + 32, y, x + 30, y + h, x - 2, y + h], STONE, (_, __, u) => 6.6 - u * 3.6, { ink: true, edge: 1.3 });
  // Papyrus, all the way round.
  for (let k = 0; k < 6; k++) { const a = x - 1 + k * 5.2; p.fill([a, 11, a + 2, 3.5, a + 2.6, 3.5, a + 4.6, 11], STONE, 4.4 - k * 0.6, { ink: true, edge: 1 }); }
  p.box(x - 2, 13, 32, 1.5, STONE, (_, __, u) => 6 - u * 4, { ink: true });
  // Something carved halfway up.
  p.oval(x + 12, 50, 4, 5.4, STONE, 2.6, { edge: -1.4 }).oval(x + 12, 50, 1.6, 2, STONE, 5).box(x + 8, 57, 9, 1, STONE, 1).box(x + 10, 59, 5, 1, STONE, 1);
};

const signs = (p: Paint) => {
  p.box(90, 12, 148, 36, STONE, (_, __, u) => 5.4 - u * 1.2, { edge: 1.5, ink: true, grain: rough(0.9, 5, 3) }).box(93, 15, 142, 30, STONE, (_, __, u) => 4.8 - u * 1, { edge: -1.3, grain: rough(0.9, 4, 5) });
  const cut = (pts: number[], soft = false) => p.line(pts.map((v) => v + 0.5), STONE, 6.8, 2, { soft }).line(pts, STONE, 0.6, 2, { soft });
  // An eye, a bird, a boat, a flower, and water.
  cut([99, 27, 108, 21, 119, 27, 109, 32, 99, 27], true);
  p.oval(109, 26.6, 3, 3, STONE, 0.4).dot(108, 25.6, STONE, 7);
  cut([109, 32, 111, 39, 116, 41], true);
  cut([104, 32, 103, 39]);
  p.fill([130, 38, 133, 33, 135, 26, 139, 22.5, 142, 18, 146.5, 18, 149, 21, 145.5, 22, 146.5, 29, 142, 35], STONE, 0.6, { soft: true }).dot(145, 19.5, STONE, 7).line([136, 33, 141, 27, 143, 29], STONE, 4, 1);
  cut([139, 35, 139, 41, 142, 41]);
  cut([143, 34, 143, 41, 146, 41]);
  p.oval(166, 29, 8.4, 8.4, STONE, 0.6).oval(166, 29, 7, 7, STONE, 5.6);
  cut([166, 22, 166, 36]);
  cut([160, 29, 172, 29]);
  cut([161, 24, 171, 34]);
  cut([171, 24, 161, 34]);
  p.oval(195, 29, 8.8, 8.8, STONE, 0.8).oval(195, 29, 1.8, 1.8, STONE, 6);
  for (let k = 0; k < 7; k++) p.oval(195 + Math.cos(k * 0.8976 - 1.5) * 5, 29 + Math.sin(k * 0.8976 - 1.5) * 5, 1.5, 1.5, STONE, 5.4);
  for (const y of [22, 29, 36]) cut([211, y, 214.5, y - 3, 218, y, 221.5, y - 3, 225, y, 228.5, y - 3]);
};

const coffin = (p: Paint) => {
  p.shadow(162, 104, 70, 6, 3.4);
  p.fill([104, 73, 220, 73, 224, 104, 100, 104], STONE, (_, __, u, v) => 5.8 - v * 2.8 - Math.abs(u - 0.4) * 1.4, { ink: true, edge: 1.3, grain: rough(0.7, 7, 9) });
  p.fill([109, 74.5, 215, 74.5, 217, 83, 107, 83], DEEP, 0.4, { ink: true }).box(103, 85.5, 118, 1.5, STONE, 1, { edge: -1 }).box(101, 101, 122, 3.5, STONE, (_, __, u) => 5 - u * 2, { edge: 1.3, ink: true });
  for (let k = 0; k < 8; k++) {
    const x = 111 + k * 13;
    p.box(x, 88, 9, 12, STONE, 4.6 - k * 0.25, { edge: -1.4 });
    // Small people with important hats.
    p.oval(x + 4.5, 91.5, 1.5, 1.7, STONE, 1).fill([x + 3, 90, x + 4.5, 88.6, x + 6, 90], STONE, 1).fill([x + 2.5, 94, x + 6.5, 94, x + 5.8, 99, x + 3.2, 99], STONE, 1).line(k % 2 ? [x + 2, 96, x + 1, 93] : [x + 7, 96, x + 8, 93], STONE, 1);
  }
};

export const tomb: Art = {
  air: 'tomb',
  light: { tint: '#ffffff', shade: '#c8c8c8', rim: '#ffffff', from: 1, ground: 0.6, gray: true },
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#ffffff', '#ffffff', true);
      p.box(0, 0, 320, 92, STONE, (_, __, ___, v) => 2 + v * 1.4, { grain: (x, y) => {
        const row = Math.floor(y / 28);
        const at = x + (row & 1) * 48;
        const [n, u, v] = [Math.floor(at / 96), ((at % 96) + 96) % 96, y % 28];
        return (u < 1 || v < 1 ? -2 : u < 2 || v < 2 ? 1 : u > 94 || v > 26 ? -0.8 : 0) + (chance(n, row, 3) - 0.5) * 1.3 + (cloud(x / 8, y / 6, 5) - 0.5) * 1.3 + (chance(n, row, 8) > 0.6 && Math.abs(u - 30 - (v * 1.1) - cloud(v / 4, n, 4) * 9) < 0.8 ? -1.8 : 0);
      } }).fall(0, 0, 320, 52, -2.6, 0);
      p.box(0, 90, 320, 46, STONE, (_, __, ___, v) => 3.6 + Math.sin(v * 3) * 0.9 - v * 0.6, { grain: (x, y) => { const v = (y / S - 90) / 46; const at = 160 + (x / S - 160) / (0.7 + v * 0.6); return (Math.abs(((at % 34) + 34) % 34) < 0.5 || [99, 111, 126].some((r) => Math.round(r * S) === y) ? -2 : 0) + (cloud(x / (10 + v * 18), y / (2 + v * 4), 6) - 0.5) * 2.4 + (chance(x, y, 3) > 0.97 ? 1.6 : chance(x, y, 4) > 0.97 ? -1.6 : 0); } });
      p.box(0, 88, 320, 2.5, STONE, 2, { ink: true, edge: 1.2 }).fall(0, 91, 320, 9, -2.2);
      column(p, 56);
      column(p, 244);
      signs(p);
      // A torch, and its bracket.
      p.fill([34, 47, 46, 47, 43, 66, 37, 66], STONE, (x, _, u) => 5 - u * 3 - (x % 5 === 0 ? 1.4 : 0), { ink: true, edge: 1.2 }).box(33, 45.5, 14, 3, STONE, (_, __, u) => 6 - u * 3, { ink: true }).box(37, 66, 6, 7, STONE, 2, { ink: true, edge: 1 });
      coffin(p);
      // A few jars, each with a face that somebody misses.
      for (const [x, y, k] of [[20, 100, 0], [31, 103, 1]] as const) { p.shadow(x, y, 8, 2, 2).fill([x - 4, y - 12, x + 4, y - 12, x + 5, y - 7, x + 3.4, y, x - 3.4, y, x - 5, y - 7], PALE, (_, __, u) => 5.4 - u * 3.4, { soft: false, ink: true, edge: 1 }).ball(x, y - 15, 3.6, 3.6, PALE, { ink: true }); if (k) p.fill([x - 3, y - 17, x - 3.5, y - 21, x - 1, y - 18], PALE, 4, { ink: true }).fill([x + 3, y - 17, x + 3.5, y - 21, x + 1, y - 18], PALE, 3, { ink: true }); p.dot(x - 1.5, y - 15.5, DEEP, 0).dot(x + 1, y - 15.5, DEEP, 0).box(x - 2.5, y - 8, 5, 0.5, DEEP, 1); }
      // Where the camera is: a bright gap, and an audience beyond it.
      p.fill([284, 21, 320, 17, 320, 103, 284, 101], DEEP, 1, { ink: true, edge: 2 }).fill([288, 26, 320, 22, 320, 99, 288, 97], g(0.72, 0.9, 1), (_, __, ___, v) => 7 - v * 4, { glows: true });
      for (const [x, y, s] of [[294, 78, 1], [304, 82, 1.2], [315, 77, 1.1], [299, 89, 1.5], [313, 91, 1.5]]) p.fill([x - 7 * s, 99, x - 6 * s, y + 6 * s, x - 2 * s, y + 3.6 * s, x + 2 * s, y + 3.6 * s, x + 6 * s, y + 6 * s, x + 7 * s, 99], DEEP, 1, { ink: true }).oval(x, y, 3.2 * s, 3.8 * s, DEEP, 1, { ink: true });
      p.box(284, 98.5, 36, 3, DEEP, 3, { edge: 2 });
      p.lamp(300, 60, 84, '#ffffff', 0.55, 1, 1.5).lamp(290, 106, 84, '#ffffff', 0.7, 0.28, 2).lamp(40, 38, 62, '#ffffff', 0.7, 1, 1.9);
    },
  }],
  objects: {
    sarcophagus: (p) => {
      p.fill([106, 59, 218, 59, 224, 73, 100, 73], PALE, (_, __, u, v) => 5.4 - u * 1.4 - v * 1.2, { ink: true, edge: 1.4 }).fill([100, 73, 224, 73, 223, 78, 101, 78], STONE, (_, __, u) => 3.8 - u * 1.4, { ink: true, edge: 1 });
      p.fill([114, 66, 120, 61, 130, 61.5, 138, 63, 206, 63, 209, 66, 206, 69.5, 138, 70, 130, 71.5, 119, 71.5], PALE, (x, _, u, v) => 5.8 - v * 2.6 - u * 0.6 + (x % 15 < 2 && x > 280 ? -2.4 : 0), { soft: true, ink: true, edge: 1 }).oval(123.5, 66.2, 5.4, 3.8, PALE, 6, { ink: true, edge: 1 });
      p.box(121, 64.4, 2.5, 0.5, DEEP, 1).box(121, 67.4, 2.5, 0.5, DEEP, 1).box(126, 65, 0.5, 2, DEEP, 1).line([136, 66, 146, 64, 156, 69], PALE, 1.6).line([136, 67, 146, 69, 156, 64], PALE, 1.6);
    },
  },
  live: (l, t) => {
    const n = Math.floor(t * 12);
    for (let k = 0; k < 15; k++) {
      const u = k / 15;
      const sway = Math.sin(n * 0.9 + k * 0.5) * u * 2.4;
      const w = Math.sin(Math.min(1, u * 1.5 + 0.25) * Math.PI) * 5.4 * (1 - u * 0.4) + 0.6;
      l.box(40 - w + sway, 45.5 - k * 1.5, w * 2, 1.5, k < 5 ? '#ffffff' : k < 10 ? '#e4e4e4' : '#a8a8a8');
      if (w > 2.6 && k < 9) l.box(40 - w * 0.45 + sway, 45.5 - k * 1.5, w * 0.9, 1.5, k < 4 ? '#d0d0d0' : '#ffffff');
    }
    for (let i = 0; i < 5; i++) { const u = (t * 0.8 + i * 0.2) % 1; l.dot(40 + Math.sin(i * 9 + t * 3) * 5 * u, 26 - u * 24, '#ffffff', 1 - u); }
    l.glow(40, 38, 54 + (n % 3) * 3, '#ffffff', 0.34 + 0.1 * drift(t * 8, 2));
  },
  over: (l, t) => {
    // Twenty-four times a second, whether anybody is watching or not.
    const n = Math.floor(t * 12);
    const r = (k: number) => chance(n, k, 77);
    l.box(0, 0, 320, 136, r(1) > 0.5 ? '#ffffff' : '#000000', 0.06 * r(2));
    if (r(3) > 0.4) { const x = 40 + ((Math.floor(n / 9) * 53) % 240); for (let y = 0; y < 136; y += 4) if (chance(n, y, 5) > 0.3) l.box(x, y, 0.5, 4, '#ffffff', 0.5); }
    for (let i = 0; i < 6; i++) l.box(r(10 + i) * 320, r(20 + i) * 136, 0.5 + Math.round(r(30 + i) * 2) / 2, 0.5 + Math.round(r(40 + i)) / 2, r(50 + i) > 0.4 ? '#000000' : '#ffffff', 0.8);
    if (r(4) > 0.92) { const [x, y] = [r(5) * 290, r(6) * 120]; for (let k = 0; k < 24; k++) l.dot(x + k, y + Math.sin(k / 4 + r(7) * 6) * 5, '#000000', 0.8); }
    l.put('corners', 0, 0, 320, 136, (p) => p.box(0, 0, 320, 136, '#000000', 0, { holes: (x, y) => { const d = Math.hypot((x / S - 160) / 186, (y / S - 68) / 92) - 0.86; return d < 0 || d * 5.5 < [0.05, 0.55, 0.2, 0.7, 0.8, 0.3, 0.95, 0.45, 0.25, 0.75, 0.1, 0.6, 1, 0.5, 0.85, 0.35][(y & 3) * 4 + (x & 3)]; } }));
  },
};
