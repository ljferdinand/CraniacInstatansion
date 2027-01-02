/** The night garden: 320 by 136. Flowers of glass, a pool that is very still, and a willow with something in its heart. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, rough } from '../../paint.ts';
import { drift } from '../../live.ts';
import { type Art, grass, pine } from '../art.ts';
import { type Arch, FLAG, INK, MOSS, OAK, OUT, PALE, PANES, STONE, archway, ashlar, bushes, glitter, ivy, motes, passage, vesperSky } from './stone.ts';

const DOOR: Arch = { x: 28, base: 104, half: 14, spring: 62, rise: 21 };
const POOL = [156, 104, 64, 13] as const;
const WILLOW = ['#08141e', '#0e2630', '#163e3c', '#225a46', '#387a4a', '#5e9e50', '#9ccc6c', '#e4f6a4'];
const BARK = ['#120c1c', '#20162a', '#342438', '#4c3844', '#6a5050', '#8c6e62', '#b6967c', '#e4c8a4'];
const YEW = ['#050a18', '#091426', '#0f2234', '#173442', '#234c4e', '#386a58', '#5c8e66', '#a0c484'];

/** Where the strands of the willow start, and how far they come down. */
const strands = Array.from({ length: 110 }, (_, i) => {
  const a = -3.35 + (i / 109) * 3.55;
  const r = 0.55 + chance(i, 1, 31) * 0.5;
  return { x: 268 + Math.cos(a) * 46 * r, y: 34 + Math.sin(a) * 26 * r, long: 34 + chance(i, 2, 31) * 42 - Math.abs(Math.cos(a)) * 6, k: i };
});
function strand(p: Paint, x: number, y: number, long: number, out: number, k: number, mid: number): void {
  const at = (v: number) => [x + out * Math.sin(v * 1.5) * 9 + Math.sin(v * 5 + k) * 0.9, y + v * long];
  const pts: number[] = [];
  for (let i = 0; i <= 8; i++) pts.push(...at(i / 8));
  p.line(pts, WILLOW, mid - 1.6, 1, { soft: true });
  for (let v = 0.06; v < 1; v += 1.15 / long) {
    const [a, b] = at(v);
    const d = (Math.round(v * long) & 1) ? 1 : -1;
    const t = mid + 0.8 - v * 1.1 + (chance(k, Math.round(v * 60), 5) - 0.5) * 2.2;
    p.dot(a + d * 0.5, b, WILLOW, t).dot(a + d, b + 0.5, WILLOW, t + 0.7).dot(a + d, b + 1, WILLOW, t - 0.9);
  }
}
function willow(p: Paint): void {
  p.shadow(268, 106, 44, 5, 2.6);
  for (const s of strands) if (s.k % 2) strand(p, s.x, s.y + 2, s.long * 0.92, Math.sign(s.x - 268) * Math.min(1, Math.abs(s.x - 268) / 34), s.k + 70, 2.9);
  // The trunk, which has had a long time to lean.
  const trunk = [248, 107, 255, 101, 258, 90, 258, 74, 254, 58, 244, 42, 240, 34, 248, 38, 258, 50, 264, 58, 266, 44, 264, 28, 271, 29, 272, 46, 273, 57, 282, 45, 292, 36, 296, 36, 290, 46, 281, 60, 278, 74, 279, 90, 282, 100, 290, 107, 276, 105, 268, 108, 259, 105];
  p.fill(trunk, BARK, (x, y, u) => 5.2 - Math.abs(u - 0.38) * 4.4 + (cloud((x + Math.sin(y * 0.06) * 7) / 2, y / 22, 7) > 0.6 ? -1.3 : 0) + (cloud((x + Math.sin(y * 0.06) * 7) / 2.4, y / 18, 5) - 0.5) * 2.6, { ink: true, edge: 1 });
  p.fill([263, 92, 262, 82, 265, 75, 270, 74, 273, 80, 273, 90, 269, 96], BARK, 5.4, { soft: true, ink: true }).fill([264.4, 91, 263.8, 82, 266, 77, 269.6, 76.4, 271.6, 81, 271.6, 89, 268.6, 93.6], INK, (_, __, u, v) => 0.6 + v * 1.6 - u * 0.4, { soft: true });
  for (let i = 0; i < 20; i++) p.oval(246 + chance(i, 1, 41) * 46, 24 + chance(i, 2, 41) * 22, 7 + chance(i, 3, 41) * 7, 4 + chance(i, 4, 41) * 4, WILLOW, (x, y, u, v) => 5 - u * 1 - v * 2.4 + (chance(x >> 1, y >> 1, i) - 0.5) * 2.6, { holes: (x, y) => cloud(x / 3, y / 3, i) > 0.62 });
  for (const s of strands) if (s.k % 2 === 0) { const c = Math.abs(s.x - 268); strand(p, s.x, s.y, s.long * (c < 14 ? 0.5 : 1), Math.sign(s.x - 268) * Math.min(1, c / 34), s.k, 5.1 - (s.x - 240) * 0.014); }
  grass(p, 244, 294, 108, 6, 7, MOSS, 3.2);
}
/** A stone lantern, with a light that the moths have an understanding with. */
function lantern(p: Paint): void {
  const x = 80;
  p.shadow(x + 2, 105, 15, 3, 2.6);
  p.box(x - 11, 100, 22, 4.5, PALE, (_, __, u, v) => 5.4 - u * 2.4 - v * 1.4, { ink: true, edge: 1 }).fill([x - 5, 100, x - 4, 92, x - 3.4, 88, x + 3.4, 88, x + 4, 92, x + 5, 100], PALE, (_, __, u) => 6 - u * 3.6, { ink: true, grain: rough(0.8, 3, 3) }).fill([x - 9, 88, x - 7, 85, x + 7, 85, x + 9, 88], PALE, (_, __, u) => 5.6 - u * 2.4, { ink: true, edge: 1 });
  p.box(x - 8, 70, 16, 15, PALE, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1 }).box(x - 5.5, 72.5, 11, 11, STUFF.lamp, (_, __, u, v) => 7.2 - Math.hypot(u - 0.5, v - 0.55) * 4, { glows: true, ink: true }).box(x - 0.5, 72.5, 1, 11, PALE, 3).box(x - 5.5, 77.5, 11, 1, PALE, 3);
  p.fill([x - 15, 70, x - 12, 67, x - 5, 61, x + 5, 61, x + 12, 67, x + 15, 70, x + 11, 70.6, x - 11, 70.6], PALE, (a, _, u, v) => 5.8 - u * 2.2 - v * 1.2 + (Math.round(a) % 11 === 0 ? -0.8 : 0), { ink: true, edge: 1.2 }).ball(x, 58.6, 2.4, 2.8, PALE, { ink: true }, 4.8);
  ivy(p, [x - 14, 68, x - 4, 61], 7, 3); for (const d of [-9, 6]) p.oval(x + d, 101, 2.4, 0.9, MOSS, 4.4);
  p.lamp(x, 78, 62, '#ffb860', 0.95, 1, 2).lamp(x, 78, 20, '#fff0c0', 0.6, 1, 1).lamp(x, 108, 52, '#ffb860', 0.6, 0.34, 1.6);
}
const PETALS: Stuff[] = [PANES[1], PANES[4], PANES[6], PANES[3], PANES[5], PANES[0], PANES[2]];
const blooms = Array.from({ length: 26 }, (_, i) => ({ x: 52 + chance(i, 1, 77) * 262, y: 118 + chance(i, 4, 77) ** 0.8 * 15, s: 0.62 + chance(i, 4, 77) ** 0.8 * 0.6, k: i })).concat([[104, 90, 0.7], [206, 91, 0.7], [216, 93, 0.8], [228, 98, 0.9], [300, 104, 1], [308, 110, 1], [60, 108, 0.9], [66, 113, 1.1]].map(([x, y, s], i) => ({ x, y, s, k: i + 40 })));
/** Blown, not grown. They ring a little. */
function bloom(p: Paint, { x, y, s, k }: { x: number; y: number; s: number; k: number }): void {
  const h = 9 * s;
  const c = PETALS[k % 7];
  p.line([x, y, x + 0.5, y - h * 0.5, x, y - h], MOSS, 5, 1, { soft: true }).line([x, y - h * 0.4, x + 2 * s, y - h * 0.65], MOSS, 4.6, 1);
  for (let j = 0; j < 5; j++) { const q = (j / 5) * 6.2832 - 1.57; p.oval(x + Math.cos(q) * 1.9 * s, y - h + Math.sin(q) * 1.6 * s, 1.35 * s, 1.15 * s, c, 4.6 - Math.sin(q) * 1.4 - Math.cos(q) * 0.7, { ink: j === 0, glows: true }); }
  p.dot(x - 0.25, y - h - 0.25, STUFF.lamp, 7, true).lamp(x, y - h, 7 * s, PANES[k % 7][4], 0.3, 1, 0.8);
}

export const garden: Art = {
  air: 'garden', light: { ...OUT, tint: '#d4dcec', shade: '#4c6c9c' },
  lamps: [{ x: 80, y: 78, r: 70, color: '#ffc070', power: 0.75 }, { x: 156, y: 104, r: 70, color: '#90a0ff', power: 0.25 }],
  layers: [
    { depth: 1, paint: (p) => {
      p.air('#dcdcf0', '#4e5098');
      vesperSky(p, 320, 88, { moon: [172, -4], stars: 1.5, glow: 0.7, seed: 41 });
      p.box(0, 62, 320, 30, ['#0c0a24', '#161038', '#221a50', '#322868', '#463880', '#605098'], (x, y) => 4 - (y / S - 66) * 0.1 + (cloud(x / 8, y / 3, 3) - 0.5) * 1.4, { holes: (x, y) => y / S < 84 - 17 * cloud(x / 130, 1, 12) - 3 * cloud(x / 30, 1, 5) });
      for (const [x, h, m] of [[64, 42, 2.2], [112, 30, 2.4], [128, 40, 2.8], [142, 33, 2.5], [196, 52, 3], [210, 38, 2.6], [222, 46, 2.8], [312, 50, 2.4]]) pine(p, x, 90, h, YEW, m, Math.round(x));
      bushes(p, 50, 190, 88, 6, 6, MOSS, 2.3); bushes(p, 236, 90, 90, 6, 9, MOSS, 2.1);
      p.box(0, 88, 320, 48, MOSS, (x, y, _, v) => 3.3 - Math.abs(v - 0.3) * 1 + (cloud(x / 26, y / 7, 3) - 0.5) * 2.4 + (cloud(x / 3, y / 1.6, 5) - 0.5) * 2); p.fall(0, 88, 320, 5, -1, 0);
      // A path of flags, half under the grass.
      for (let i = 0; i < 15; i++) { const [x, y, w] = [30 + i * 20, 122 + Math.sin(i * 1.1) * 3, 8 + chance(i, 1, 9) * 3]; p.fill([x - w, y, x - w * 0.7, y - 3, x + w * 0.5, y - 3.4, x + w, y - 0.6, x + w * 0.7, y + 3, x - w * 0.6, y + 3.2], FLAG, (q, r, u, v) => 4.4 - v * 1.4 - u * 0.6 + (cloud(q / 5, r / 2, i) - 0.5) * 1.6, { ink: true, edge: 1.2 }); }
      // The pool: a rim of round stones, and then the sky again, the other way up.
      const [cx, cy, rx, ry] = POOL;
      p.shadow(cx, cy + 3, rx + 10, ry + 6, 2);
      p.oval(cx, cy, rx, ry, ['#08081e', '#100f34', '#1b184e', '#2b256c', '#433a8c', '#6c5cac', '#b098cc', '#fbeede'], (x, y, _u, v) => 2.2 + (1 - v) * 2 + Math.sin(y / 1.5 + cloud(x / 26, y / 3, 3) * 10) * 0.45 + Math.exp(-(((x / S - 166) / 11) ** 2)) * (cloud(x / 8, y / 1.2, 5) > 0.45 ? 3.4 : 0.8), { glows: true });
      for (let i = 0; i < 24; i++) { const q = chance(i, 1, 15) * 6.28; const d = chance(i, 2, 15) ** 0.5 * 0.88; p.dot(cx + Math.cos(q) * d * rx, cy + Math.sin(q) * d * ry, '#e8e0ff', 5, true); }
      for (const [x, y, r, f] of [[118, 107, 6, 1], [130, 111, 4, 0], [196, 102, 6, 1], [184, 111, 4.6, 0], [204, 107, 3.6, 0]]) { p.oval(x, y, r, r * 0.34, MOSS, (_, __, u, v) => 5.6 - u - v, { ink: true, edge: 1, glows: true, holes: (a, b) => a / S > x && Math.abs(b / S - y) < (a / S - x) * 0.14 }); if (f) { for (const [d, t] of [[-2, 5], [2, 4.6], [-1, 6], [1, 5.6], [0, 7]]) p.fill([x + d - 1, y - 0.5, x + d * 1.6, y - 3.6, x + d + 1, y - 0.5], PANES[4], t, { glows: true }); } }
      for (let i = 0; i < 48; i++) { const q = (i / 48) * 6.2832; const [x, y] = [cx + Math.cos(q) * (rx + 2), cy + Math.sin(q) * (ry + 1)]; const r = 2.8 + chance(i, 1, 19) * 1.7; p.ball(x, y, r * 1.1, r * 0.78, PALE, { ink: true, grain: rough(0.7, 3, i) }, 4 + (chance(i, 2, 19) - 0.5)); }
      // The Abbey's back wall.
      p.fall(56, 20, 10, 74, -1.6, 0, true).box(0, 0, 57, 105, STONE, (_, __, u) => 3.7 - u * 0.5, { grain: ashlar(18, 52, 3), edge: 1 }).wear(0, 0, 57, 104, -0.9, 30, 4, 0.5); p.box(0, 14, 59, 3.5, STONE, (_, __, u, v) => 5.6 - v * 2.4 - u, { ink: true }).fall(0, 17.5, 57, 4, -1.5, 0);
      passage(p, DOOR, { lit: 1.2 }); archway(p, DOOR, 6.4, STONE, { mid: 4.2, steps: 3, seed: 4, stones: 6 }); p.box(8, 102.5, 41, 3, STONE, (_, __, u, v) => 5.4 - v * 2 - u, { ink: true });
      ivy(p, [18, 0, 44, 3, 57, 0], 30, 5, MOSS, 3.8, 3); ivy(p, [57, 12, 57, 84], 9, 6, MOSS, 3.4, 3); ivy(p, [0, 30, 6, 70], 10, 9, MOSS, 3, 2);
      // Reeds, with something small alight among them.
      for (let i = 0; i < 17; i++) { const [x, h] = [97 + chance(i, 1, 23) * 22, 14 + chance(i, 2, 23) * 13]; const q = (chance(i, 3, 23) - 0.5) * 5; p.line([x, 94, x + q * 0.3, 94 - h * 0.6, x + q, 94 - h], MOSS, 3 + chance(i, 4, 23) * 3, 1 + (i % 2), { soft: true }); if (i % 3 === 0) p.line([x + q, 94 - h - 3.4, x + q, 94 - h + 1], OAK, 4.4, 3).dot(x + q - 0.25, 94 - h - 4, OAK, 6); }
      lantern(p); willow(p);
      grass(p, 56, 100, 108, 5, 15, MOSS, 3.4); grass(p, 0, 320, 136, 6, 16, MOSS, 3); for (const b of [...blooms].sort((a, b) => a.y - b.y)) bloom(p, b);
      p.lamp(108, 84, 14, '#f0e070', 0.5, 1, 1.2);
      p.wash('#04040f', (x, y) => 0.45 * Math.max(0, (y - 118) / 26) + 0.3 * Math.max(0, (16 - y) / 24) + 0.35 * Math.max(0, 1 - Math.min(x, 320 - x) / 40));
    } },
  ],
  live: (l, t) => {
    l.glow(80, 78, 26, '#ffc880', 0.26 + 0.08 * drift(t * 3, 2));
    // The moths. They have all night, and then all of the next one.
    for (let i = 0; i < 5; i++) { const q = t * (0.9 + i * 0.17) + i * 1.9; const r = 9 + 5 * drift(t * 0.6, i * 5); const [x, y] = [80 + Math.cos(q) * r * 1.3, 74 + Math.sin(q * 1.3) * r * 0.7]; const w = Math.sin(t * 22 + i) > 0 ? 1.5 : 0.5; l.box(x - w, y, w * 2, 0.5, '#fff0d0').box(x - 0.25, y - 0.5, 0.5, 1.5, '#c8a880'); }
    for (let i = 0; i < 9; i++) { const a = Math.sin(t * 0.7 + i * 2.2); if (a > 0) { const [x, y] = [99 + (i * 37) % 23 + Math.sin(t * 0.5 + i) * 2, 72 + (i * 23) % 20 + Math.cos(t * 0.4 + i) * 2]; l.dot(x, y, '#f8f48c', a, 2).glow(x, y, 5, '#d8e850', a * 0.5); } }
    glitter(l, t, 98, 116, 95, 114, 14, 166, '#fff4e0');
    // One ring, from nothing, out to the edge.
    const u = (t * 0.16) % 1; for (let i = 0; i < 60; i++) { const q = (i / 60) * 6.2832; l.dot(150 + Math.cos(q) * u * 46, 104 + Math.sin(q) * u * 10, '#c0b4f4', (1 - u) * 0.5); }
    for (const b of blooms) { const a = Math.sin(t * 1.1 + b.k * 1.7); if (a > 0.55) l.dot(b.x - 1, b.y - 9 * b.s - 1, '#ffffff', (a - 0.55) * 2.2); }
    for (const s of strands) if (s.k % 9 === 0) { const a = Math.sin(t * 0.7 + s.k); l.dot(s.x + Math.sign(s.x - 268) * 8 + a * 1.5, s.y + s.long * (0.5 + 0.1 * a), '#d8f4a0', 0.5 + 0.4 * a); }
  },
  over: (l, t) => { motes(l, t, 20, 40, 290, 90, 22, '#d0e8ff', 0.6, -1); },
};
