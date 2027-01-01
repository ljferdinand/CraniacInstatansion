/** The title card: a hill, a house, and one window lit. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import { type Art, hills, sky, trees } from '../art.ts';
import { BRASS, SIDING, WINE } from './house.ts';
import { LAWN, TIMBER } from './porch.ts';

const FAR = ['#151440', '#1c1a4c', '#242058', '#2e2766', '#3a3074', '#4c3c86', '#65509a', '#8a6cac'];
const NEAR = ['#090b22', '#0d122e', '#121a3a', '#192644', '#22344e', '#2f4858', '#446462', '#6a8a70'];
const DREDGE = ['#1c0a34', '#34124c', '#561e6a', '#7e3488', '#a852a0', '#d07cb4', '#f0b4cc', '#ffecf0'];
const HILL = ['#0c1c24', '#143632', '#1e5a40', '#34824a', '#5caa54', '#94cc68', '#ccea94', '#f8ffe0'];

/** All angles, and none of them right. */
function mansion(p: Paint): void {
  const wall = (x: number, y: number, w: number, h: number, mid = 2.6) => p.box(x, y, w, h, SIDING, (_, __, u) => mid + 0.9 - u * 1.8, { ink: true, grain: (_, b) => (b % 5 === 0 ? -1.2 : b % 5 === 1 ? 0.6 : 0) });
  const roof = (pts: number[], mid = 3) => p.fill(pts, WINE, (_, __, u) => mid + 1 - u * 2, { ink: true, edge: 1.2, grain: (x, y) => (y % 4 === 0 ? -1 : 0) + ((x + (y >> 2) * 3) % 7 === 0 ? -0.7 : 0) });
  const win = (x: number, y: number, w = 5, h = 8, lit = false) => { p.box(x - 0.5, y - 0.5, w + 1, h + 1, SIDING, 5.4, { ink: true }).box(x, y, w, h, lit ? STUFF.lamp : STUFF.glass, lit ? 6 : 1.4, { glows: lit, edge: lit ? 0 : -0.6 }).box(x + w / 2 - 0.25, y, 0.5, h, SIDING, 2).box(x, y + h / 2, w, 0.5, SIDING, 2); };
  // Chimneys, a tower, a wing, and the rest of it.
  for (const [x, y] of [[226, 36], [262, 42]]) p.box(x, y, 6, 22, STUFF.brick, (_, b, u) => 3.4 - u * 1.6 - (b % 4 === 0 ? 1.2 : 0), { ink: true }).box(x - 1, y - 1, 8, 2.5, STUFF.brick, 3.6, { ink: true });
  wall(210, 72, 20, 32, 2.2); roof([207, 72, 213, 62, 232, 62, 232, 72], 2.4); win(214, 79); win(221, 79); win(214, 92, 5, 7); win(221, 92, 5, 7);
  wall(227, 60, 46, 44); roof([222, 61, 231, 46, 268, 46, 277, 61]);
  roof([236, 60, 248, 38, 260, 60], 3.4); wall(240.5, 50, 15, 10, 2.8); p.oval(248, 52, 3, 3, SIDING, 5, { ink: true }).oval(248, 52, 2.2, 2.2, STUFF.glass, 1.6);
  win(232, 65); win(242, 65); win(250, 65); win(260, 65);
  wall(270, 44, 18, 60, 2.8); roof([267, 45, 279, 14, 291, 45], 3.4); p.line([279, 14, 279, 5], TIMBER, 5, 2).fill([279, 6, 285, 7.6, 279, 9], BRASS, 4, { ink: true }); win(276, 50, 6, 9); win(276, 65, 6, 9); win(276, 82, 6, 9);
  // Its porch, its door, and the one window.
  p.fill([229, 82, 233, 77, 266, 77, 270, 82], WINE, 3, { ink: true, edge: 1.1 }); for (const x of [231, 243, 255, 266]) p.box(x, 82, 1.5, 21, SIDING, 5.4, { ink: true });
  p.box(246, 86, 7, 17, WINE, 3.6, { ink: true, edge: 1 }).box(247.5, 88, 4, 5, STUFF.lamp, 3.6, { glows: true }); win(234, 86, 7, 10, true); win(258, 86, 6, 10); p.box(229, 102, 41, 2, TIMBER, 4.4, { ink: true });
  p.lamp(237.5, 91, 24, '#ffb850', 0.9, 1, 2).lamp(238, 108, 26, '#ffb850', 0.7, 0.4, 2);
}

export const title: Art = {
  air: 'outdoors',
  light: { tint: '#ffffff', rim: '#ffffff', from: 1 },
  layers: [{
    depth: 1,
    paint: (p) => {
      sky(p, 320, 122, { stars: 1.3, moon: [246, 50, 31], clouds: 1 });
      hills(p, 320, 122, FAR, 22, 23, 14);
      p.air('#b4b0e6', '#7c74c8');
      trees(p, 320, 128, 16, NEAR, 5, { mid: 2.6 });
      // The hill.
      const top = (x: number) => 132 - 29 * Math.exp(-(((x - 248) / 62) ** 2)) - Math.sin(x / 11) * 0.8;
      const pts = [0, 136]; for (let x = 0; x <= 320; x++) pts.push(x, top(x)); pts.push(320, 136);
      p.fill(pts, LAWN, (x, y) => { const d = y / S - top(x / S); return 4.2 - d / 9 + (d < 1 ? 1 : 0) + (cloud(x / 12, y / 4, 6) - 0.5) * 2.4 + (chance(x, y, 3) > 0.9 ? 1 : 0); }, { ink: true });
      mansion(p);
      // A path nobody has to take.
      for (let k = 0; k < 15; k++) { const v = k / 15; const [x, y, w] = [250 - v * v * 50 + Math.sin(v * 9) * 7, 105 + v * 30, 5 + v * 12]; p.fill([x, y, x + w, y, x + w - 1, y + 1.3 + v, x + 1, y + 1.3 + v], STUFF.dirt, 5.4 - v, { ink: true }); }
      // An iron fence, and a tree that has seen the end of this.
      for (let x = 289; x < 320; x += 4) p.line([x, top(x) + 3, x, top(x) - 7], TIMBER, 2, 2).dot(x, top(x) - 7.5, TIMBER, 5);
      const limb = (q: number[], wide: number) => p.line(q, TIMBER, 0.4, wide + 2, { soft: true }).line(q, TIMBER, 3, wide, { soft: true });
      limb([305, 134, 303, 112, 306, 90, 301, 74], 6); limb([305, 104, 315, 90, 314, 78, 319, 70], 3); limb([305, 96, 296, 86, 294, 76], 3); limb([302, 80, 308, 70, 307, 62], 2); limb([301, 76, 296, 68], 2);
      // The name of it.
      const DARK = '#0c0618';
      p.sign('houseOn', 78, 14, DARK, 0, { fat: 2 }).sign('houseOn', 78, 14, DARK, 0, { dx: 2, dy: 3, fat: 1 }).sign('houseOn', 78, 14, STUFF.cream, (v) => 7 - v * 3.2, { glows: true });
      for (const [name, x, y, ramp] of [['dredge', 101, 57, DREDGE], ['hill', 55, 104, HILL]] as const) {
        p.sign(name, x, y, DARK, 0, { fat: 3 }).sign(name, x, y, DARK, 0, { dx: 4, dy: 6, fat: 1 }).sign(name, x, y, ramp, 1, { dx: 2, dy: 3, glows: true });
        p.sign(name, x, y, ramp, (v, a, b) => 7 - v * 5.2 + (cloud(a / 9, b / 3, 4) - 0.5) * 1.4, { glows: true });
      }
      const RIBBON = ['#1c0f38', '#2c1850', '#44286c', '#60408a', '#8460a8', '#ac8cc8', '#d8c0e4', '#fff4ff'];
      for (const d of [-1, 1]) p.fill([160 + d * 46, 124.5, 160 + d * 62, 124.5, 160 + d * 58, 129, 160 + d * 62, 133.5, 160 + d * 46, 133.5], RIBBON, (_, __, u) => 2.4 - Math.abs(u - 0.5), { ink: true });
      p.box(108, 122, 104, 10, RIBBON, (_, __, ___, v) => 4 - v * 1.6, { ink: true, edge: 1, glows: true }).text('R E M A S T E R E D', 160, 127, ['#c08cd8', '#f0d0ff', '#fffaff'], 7, { glows: true, shade: 3 });
    },
  }],
  live: (l, t) => {
    l.glow(237.5, 91, 18, '#ffc860', 0.2 + 0.1 * drift(t * 3, 1));
    // Somebody is up.
    const u = (t * 0.13) % 1;
    if (u < 0.3) l.box(233 + u * 30, 88.5, 2, 7.5, '#4a2024', 0.9);
    for (let i = 0; i < 5; i++) {
      const v = (t * (0.03 + i * 0.006) + i * 0.21) % 1;
      const [x, y] = [330 - v * 190, 24 + i * 9 + Math.sin(t * 1.5 + i * 2) * 8];
      const up = Math.sin(t * 15 + i) * 1.8;
      l.line(x - 3.5, y - up, x, y, '#0a0720', 1, 2).line(x, y, x + 3.5, y - up, '#0a0720', 1, 2);
    }
    // A cloud goes over the moon, and takes its time.
    const way = ((t * 2.2) % 150);
    l.put('title cloud', 0, 0, 110, 12, (p) => p.box(0, 0, 110, 12, ['#332560', '#4c306e', '#6e3f78'], (_, __, ___, v) => 5 - v * 4, { glows: true, holes: (a, b) => (1 - Math.hypot(a / 110 - 1, b / 12 - 1)) + (cloud(a / 18, b / 4, 9) - 0.5) * 1.2 < 0.25 }), { dx: 190 + way, dy: 52, a: 0.75 * Math.sin((way / 150) * Math.PI) });
  },
};
