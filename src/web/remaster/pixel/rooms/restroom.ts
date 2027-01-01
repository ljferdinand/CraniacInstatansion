/** The restroom: 320 by 136, regrettably lit. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, rough, tiles } from '../paint.ts';
import { drift } from '../live.ts';
import type { Art } from './art.ts';
import { floor, stud, tube, wayOut } from './indoors.ts';

const STALL = ['#1a1848', '#26265e', '#353878', '#484e92', '#5e66aa', '#7c86c0', '#a4aed8', '#dce4f4'];
const SEA = ['#0c2430', '#143c42', '#1e5450', '#2c6e5c', '#428a6c', '#64a880', '#98ca9c', '#dcf0c8'];
const CHINA = ['#3a4a5c', '#5c7078', '#84988e', '#acbca4', '#ccd6bc', '#e6ecd2', '#f8fae8', '#ffffff'];

const KEY = ['#7c86c0', '#a4aed8', '#c8d0ec', '#f0f4ff'];
/** Written on a door by somebody with a key and some time. */
const scratched = (p: Paint, words: string, x: number, y: number, how: { font?: 'say' | 'tiny'; lean?: number; gap?: number } = {}, tone = 5, stuff: Stuff = KEY) => void p.text(words, x, y, stuff, tone, how);
const door = (p: Paint, x: number, words: () => void) => {
  p.box(x, 26, 62, 62, STALL, (_, __, u, v) => 4.4 - u * 0.9 - v * 0.7, { edge: 1.4, ink: true, grain: rough(0.5, 9, x) }).wear(x + 1, 62, 60, 25, -0.9, 9, x, 0.35);
  p.box(x + 50, 52, 5, 8, STUFF.chrome, 5, { ink: true, edge: 1 }).box(x + 51, 55, 3, 1, STUFF.night, 1);
  for (const y of [33, 78]) p.box(x, y, 3, 5, STUFF.chrome, 4, { ink: true });
  words();
  p.box(x, 88, 62, 14, STUFF.night, (_, __, ___, v) => 0.6 + v * 1.4);
};

export const restroom: Art = {
  air: 'restroom',
  light: { tint: '#dcecd4', shade: '#8ea8b4', rim: '#f2ffe0', from: -1, ground: 0.35 },
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#eaf6dc', '#a8b8c4');
      p.box(0, 0, 320, 92, STUFF.tile, (_, __, ___, v) => 3.5 + Math.sin(v * 3) * 0.7, { grain: tiles(16, 4) });
      for (const [y, h] of [[36, 6], [84, 8]]) p.box(0, y, 320, h, SEA, 3.8, { edge: 1, grain: (x) => (x % 16 === 0 ? -1.4 : x % 16 === 1 ? 0.7 : 0) });
      // Damp, with ambitions.
      for (const [x, y, r] of [[50, 4, 24], [160, 0, 30], [318, 74, 22], [118, 86, 18]]) p.tone([x - r, y - r * 0.6, x + r, y - r * 0.6, x + r, y + r * 0.6, x - r, y + r * 0.6], (a, b) => { const d = Math.hypot((a / S - x) / r, (b / S - y) / (r * 0.6)) + (cloud(a / 9, b / 7, 5) - 0.5) * 0.7; return d < 0.7 ? -1.3 : d < 0.85 ? -0.5 : d < 0.9 ? -1.6 : 0; });
      for (let i = 0; i < 34; i++) p.fall(chance(i, 1, 8) * 320, 8 + chance(i, 2, 8) * 30, 0.5, 10 + chance(i, 3, 8) * 34, -1.2, 0);
      p.line([158, 0, 158, 14, 164, 30, 162, 52, 166, 78], STUFF.tile, 0.4).line([164, 30, 170, 36], STUFF.tile, 0.4).line([162, 52, 156, 58, 157, 64], STUFF.tile, 0.4);
      // Tiles that left.
      for (const [x, y] of [[112, 24], [112, 32], [120, 24], [152, 72], [24, 8]]) p.box(x, y, 8, 8, STUFF.wood, 2.2, { edge: -1.4, grain: rough(1, 2, 7) });
      floor(p, 92, CHINA, SEA, 20, 8);
      p.fall(0, 92, 320, 12, -2.2);
      // A puddle that nobody claims.
      p.oval(114, 119, 19, 4.4, SEA, 1.6).oval(114, 119, 18, 3.8, STUFF.glass, (x, y, _, v) => 4 + v * 1.4 + (cloud(x / 9, y, 4) > 0.6 ? 1.3 : 0)).line([104, 117.8, 114, 117.4], STUFF.chrome, 7).line([118, 120.5, 124, 120.2], STUFF.chrome, 7);
      // Paper, going somewhere.
      p.fill([226, 126, 232, 121.5, 240, 122.5, 247, 126.5, 245, 128.5, 239, 125, 233, 124.5, 228, 128.5], STUFF.paper, (_, __, u) => 5.8 - u * 1.4, { edge: 1, ink: true });
      wayOut(p, 8, 31, SEA);
      // A mirror that has given up being one, and the sink under it.
      p.box(63, 20, 42, 37, STUFF.chrome, (_, __, u, v) => 4.8 - u - v, { edge: 1.4, ink: true }).box(66, 23, 36, 31, STUFF.glass, (x, y) => 4 + ((x + y * 1.4) % 64 < 15 ? 1.6 : (x + y * 1.4) % 64 < 19 ? 0 : (x + y * 1.4) % 64 < 23 ? 1.2 : 0) - (y / S - 23) * 0.04, { edge: -1 }).wear(66, 23, 36, 31, -0.9, 7, 4, 0.3);
      p.line([102, 30, 94, 34, 90, 42, 96, 46, 94, 54], STUFF.glass, 0.6).line([94, 34, 88, 30], STUFF.glass, 0.6).line([102.5, 30.5, 94.5, 34.5, 90.5, 42.5], STUFF.glass, 7);
      p.text('SMILE!', 80, 49, STUFF.red, 3.8, { lean: -0.12 });
      p.shadow(84, 101, 20, 3.4, 1.6).fill([78, 74, 90, 74, 88, 101, 80, 101], CHINA, (_, __, u) => 5.4 - u * 3, { ink: true });
      p.fill([58, 67, 110, 67, 110, 70, 105, 77, 63, 77, 58, 70], CHINA, (_, __, u, v) => 6.4 - v * 2.6 - u * 0.8, { edge: 0.8, ink: true }).oval(84, 69.5, 18, 1.8, CHINA, 1.6, { edge: -1.2 }).fall(67, 70, 2, 7, -2.4, 0);
      p.line([84, 67.5, 84, 61, 78, 60.5, 77.5, 63.5], STUFF.chrome, 0, 5).line([84, 67.5, 84, 61, 78, 60.5, 77.5, 63.5], STUFF.chrome, 4, 3).line([83.5, 67, 83.5, 60.5, 78, 60], STUFF.chrome, 7).oval(91, 65, 2.2, 1.7, STUFF.red, 4.6, { ink: true, edge: 1 }).oval(73, 65, 2.2, 1.7, STUFF.glass, 4.6, { ink: true, edge: 1 });
      p.box(98, 65, 6, 2.5, ['#7a4a6a', '#c88aa0', '#f0c0c4'], 4, { ink: true, edge: 1 });
      // It hasn't dried anything since spring.
      p.box(123, 43, 28, 20, CHINA, (_, __, u, v) => 5.8 - u * 1.4 - v * 0.8, { edge: 1.2, ink: true }).oval(137, 50, 4, 4, STUFF.chrome, 4.6, { ink: true, edge: 1 }).oval(137, 50, 2.4, 2.4, STUFF.red, 4, { edge: 1 }).box(132, 62, 10, 4, STUFF.steel, 2.6, { ink: true, edge: 1 }).box(133.5, 65, 7, 1, STUFF.night, 0);
      for (let k = 0; k < 2; k++) p.box(126 + k * 2, 56.5 + k * 2.5, 21 - k * 5, 0.5, STUFF.night, 3).box(133, 56.5 + k * 2.5, 1, 0.5, CHINA, 5.4).box(140, 56.5 + k * 2.5, 1, 0.5, CHINA, 5.4);
      // The stalls.
      p.box(165, 16, 148, 9, STALL, 2.4, { edge: 1.4, ink: true }).box(165, 25, 148, 2, STUFF.night, 0.6);
      for (const x of [166, 236, 306]) p.box(x, 25, 7.5, 78, STALL, (_, __, u) => 3.8 - u * 2, { edge: 1, ink: true }).box(x - 0.5, 100, 8.5, 3, STUFF.chrome, 4, { edge: 1, ink: true });
      door(p, 174, () => {
        scratched(p, 'WRAP UR', 199, 36, { lean: -0.05 });
        scratched(p, 'MUMMY', 199, 45.5, { lean: 0.04, gap: 1 }, 6);
        p.line([184, 51.5, 198, 51, 215, 52], STALL, 7).line([188, 53, 208, 52.8], STALL, 6);
        scratched(p, 'CALL YR MOM', 204, 77.5, { font: 'tiny', lean: 0.03 }, 4);
        p.oval(184, 73, 3, 3, STALL, 6).oval(184, 73, 2.4, 2.4, STALL, 3.4).dot(183, 72.3, STALL, 7).dot(185, 72.3, STALL, 7).line([182.8, 74.4, 184, 75, 185.2, 74.4], STALL, 7);
        p.fill([179, 62, 181, 60, 183, 62, 181, 65], STALL, 6, { holes: (x, y) => (x + y) % 2 === 0 });
      });
      door(p, 243, () => {
        p.fill([253, 44, 296, 43, 296.5, 60, 253.5, 61], STUFF.gold, (_, __, u) => 5.6 - u * 0.8, { edge: 1, ink: true }).text('NOPE', 275, 52, STUFF.night, 0.6, { gap: 2 });
        for (const [x, y] of [[254.5, 45], [295, 44]]) p.fill([x - 4, y - 1, x + 3, y - 2.5, x + 4, y, x - 3, y + 1.5], STUFF.paper, 5, { holes: (a, b) => (a + b) % 3 === 0 });
        // Boards, for good measure.
        p.fill([243, 72, 305, 66, 305.5, 71, 243.5, 77], STUFF.wood, (x, y) => 4.4 + (cloud(x / 30, (y + x * 0.1) / 1.4, 5) > 0.64 ? -1.3 : 0), { edge: 1.3, ink: true });
        for (const [x, y] of [[246, 73.5], [249, 75], [299, 68], [302, 69.5]]) stud(p, x, y);
      });
      tube(p, 96, 2, 58, ['#c8f0b8', '#eaffdc', '#ffffff']);
      for (const [x, y] of [[99, 3.5], [101, 4], [147, 3.5]]) p.dot(x, y, STUFF.night, 2, true);
      p.lamp(125, 4, 150, '#dcffc4', 0.55, 0.72, 1.8).lamp(125, 110, 120, '#dcffc4', 0.35, 0.24, 1.2);
    },
  }],
  live: (l, t) => {
    // One tap, one drop, all night.
    const u = (t * 0.7) % 1;
    if (u < 0.3) l.box(77, 63.5 + u * 1.4, 1, 1, '#cfeef2');
    else if (u < 0.42) l.box(77.25, 64 + ((u - 0.3) / 0.12) ** 2 * 5, 0.5, 1.5, '#cfeef2');
    else if (u < 0.5) l.dot(75.5, 68.5, '#ffffff').dot(79, 68.5, '#ffffff').dot(77, 67.5, '#cfeef2');
    const bad = drift(t * 13, 7) > 0.55 || drift(t * 0.8, 2) > 0.7;
    if (bad) l.box(0, 0, 320, 136, '#0c1c26', 0.24); else l.glow(125, 4, 76, '#dcffc4', 0.14);
  },
};
