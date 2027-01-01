/** The kitchen: 320 by 136. Everything in it is labeled. */
import { type Paint, S, STUFF, type Stuff, cloud, rough, tiles } from '../../paint.ts';
import { drift } from '../../live.ts';
import { things } from '../../things.ts';
import type { Art } from '../art.ts';
import { floor } from '../indoors.ts';
import { BONE, BRASS, GREENWARE, IRON, LAGOON, MAHOGANY, WALNUT, corners, door, plaque } from './house.ts';

const WALL = ['#0c1c28', '#143034', '#1e463c', '#306046', '#4a7c50', '#6c985c', '#98b672', '#d0d898'];
const TILE = ['#2c2c48', '#4c4a62', '#76707c', '#a09a94', '#c4bca8', '#e0d8be', '#f4eed8', '#ffffff'];
const ENAMEL = ['#2a2c4c', '#484c6c', '#6e748e', '#969eae', '#bcc4c8', '#dce0da', '#f4f4ea', '#ffffff'];
const COPPER = ['#2a0e18', '#4c1a1e', '#762e24', '#a24a2e', '#cc6c3e', '#ea9658', '#fcc486', '#fff0cc'];

/** A tin with a word on it. */
const tin = (p: Paint, x: number, y: number, w: number, h: number, c: Stuff, words = '') => {
  p.box(x, y - h, w, h, c, (_, __, u) => 5.2 - u * 2.6, { ink: true }).box(x - 0.5, y - h - 1.5, w + 1, 2, c, (_, __, u) => 6 - u * 2.6, { ink: true });
  p.box(x + 1, y - h + 3, w - 2, 4.5, BONE, 5).text(words, x + w / 2 + 0.25, y - h + 5.25, STUFF.night, 1, { font: 'tiny' });
};

function fridge(p: Paint): void {
  p.shadow(77, 104, 26, 3.4, 2.6).fall(96, 38, 6, 64, -1.6, -0.2, true);
  for (const x of [59, 89]) p.box(x, 100, 4, 4, IRON, 3, { ink: true });
  p.fill([56, 101, 56, 41, 58, 36.5, 62, 34, 90, 34, 94, 36.5, 96, 41, 96, 101], ENAMEL, (_, __, u, v) => 5.5 - u * 1.9 - v * 0.9, { ink: true, edge: 1.4, grain: rough(0.25, 9, 4) });
  p.box(57, 54, 38, 1, ENAMEL, 1).box(57, 55, 38, 0.5, ENAMEL, 6.4).tone([88, 38, 95, 42, 95, 100, 88, 100], -0.8);
  p.fill([59.5, 45, 59.5, 38.5, 62, 36.5, 72, 36.5, 72, 37, 62.5, 37.5, 60.5, 39, 60.5, 45], ENAMEL, 7);
  for (const [y, h] of [[42, 8], [58, 14]]) p.box(61, y, 2.5, h, STUFF.chrome, (_, b) => 6 - ((b - y * S) / (h * S)) * 3, { ink: true }).box(60.5, y + h - 2, 3.5, 3, STUFF.chrome, 4.4, { ink: true });
  for (const y of [40, 50, 59, 94]) p.box(93, y, 3, 3, STUFF.chrome, 4.6, { ink: true });
  p.text('ICE', 79.5, 46, STUFF.chrome, 2.4, { font: 'say' });
  // A note, and a magnet in the shape of nothing in particular.
  p.tone([73, 69, 91, 68, 91, 69.5, 73, 70.5], -1.2).fill([72, 57, 90, 56.5, 90.5, 68, 72.5, 68.5], STUFF.paper, (_, __, u, v) => 5.8 - u * 0.8 - v * 0.6, { ink: true }).oval(81, 58, 1.4, 1.4, STUFF.red, 4.6, { ink: true, edge: 1 });
  p.text('TO DO', 81.25, 61.5, STUFF.red, 3, { font: 'tiny' }); for (const [y, w] of [[63.5, 11], [64.75, 12], [66, 9]]) p.box(74.5, y, w, 0.5, STUFF.night, 2.6);
  p.box(62, 96, 28, 1, ENAMEL, 1.4).box(62, 98, 28, 1, ENAMEL, 1.4);
}
function stove(p: Paint): void {
  p.shadow(124, 104, 25, 3.4, 2.6);
  for (const x of [106, 138]) p.fill([x, 100, x + 4, 100, x + 5, 104, x - 1, 104], IRON, 4, { ink: true });
  p.box(104, 68, 40, 33, ENAMEL, (_, __, u, v) => 4.8 - u * 1.6 - v * 0.6, { ink: true, edge: 1.3, grain: rough(0.25, 8, 6) });
  p.box(102, 65, 44, 3.5, IRON, (_, __, ___, v) => 5.4 - v * 3, { ink: true, edge: 1 });
  p.box(106, 70, 36, 6.5, IRON, 2.6, { edge: -0.8 });
  for (const x of [110, 118, 126, 134]) p.oval(x + 1.5, 73.2, 1.9, 1.9, BONE, (_, __, u, v) => 5.8 - (u + v) * 1.4, { ink: true }).line([x + 1.5, 73.2, x + 1.5 + (x % 3 - 1), 71.8], STUFF.red, 3);
  // It's always on.
  p.box(108, 79, 32, 18, IRON, 3.4, { ink: true, edge: 1.3 }).box(111, 82, 26, 12.5, STUFF.lamp, (_, __, u, v) => 1.6 + v * 3.4 - Math.abs(u - 0.5) * 2, { glows: true });
  p.box(109.5, 79.8, 29, 1.5, STUFF.chrome, (_, b) => 6.4 - (b & 1) * 2, { ink: true });
  // A chimney, and a pan for every size of mistake.
  p.fill([113, 50, 113, 66, 135, 66, 135, 50], COPPER, (_, __, u, v) => 5.6 - Math.abs(u - 0.28) * 4 - v * 0.7, { ink: true, edge: 1 }).box(111.5, 52, 25, 2.5, COPPER, (_, __, u) => 6.4 - u * 3, { ink: true }).fill([113, 50.5, 115, 47.5, 133, 47.5, 135, 50.5], COPPER, (_, __, u) => 5.6 - u * 2.6, { ink: true, edge: 1 }).box(122, 45, 4, 2.5, IRON, 4, { ink: true, edge: 1 });
  for (const s of [-1, 1]) p.line([124 + s * 11, 56, 124 + s * 14.5, 56, 124 + s * 14.5, 61, 124 + s * 11, 61], IRON, 4, 2);
  p.line([116, 54.5, 116, 64], COPPER, 7, 2);
}

/** One hook, with nothing on it. */
const hook = (p: Paint) => void p.oval(172.5, 51, 2, 2.2, BRASS, 4.6, { ink: true, edge: 1 }).line([172.5, 52, 172.5, 57, 174, 58.6, 176, 58, 176.4, 55.6], BRASS, 0, 4, { soft: true }).line([172.5, 52, 172.5, 57, 174, 58.6, 176, 58, 176.4, 55.6], BRASS, 5, 2, { soft: true }).dot(172, 50, BRASS, 7);

export const kitchen: Art = {
  air: 'scullery',
  light: { tint: '#fff0d4', shade: '#a8a8c8', rim: '#ffdc90', from: 1, ground: 0.42 },
  lamps: [{ x: 180, y: 24, r: 130, color: '#ffc864', power: 0.4 }],
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#e6dccc', '#9c94c4');
      p.box(0, 0, 320, 52, WALL, (_, __, ___, v) => 3.9 - v * 0.5, { grain: rough(0.5, 14, 2) }).wear(0, 0, 320, 52, -0.8, 34, 6, 0.45).wear(0, 0, 320, 26, -0.7, 20, 9, 0.35);
      p.box(0, 0, 320, 6, MAHOGANY, (_, y) => [1.4, 2, 4.4, 4, 3, 2.2, 3.6, 2.6, 1.4, 1, 0.5, 0.4][y] ?? 1).fall(0, 6, 320, 7, -1.7);
      p.box(0, 53, 320, 47, TILE, (_, __, ___, v) => 4.5 - v * 0.6, { grain: tiles(14, 5) }).box(0, 53, 320, 47, GREENWARE, 3.4, { holes: (x, y) => ((Math.floor(x / 14) + Math.floor(y / 14)) & 3) !== 0 || x % 14 === 0 || y % 14 === 0 || Math.abs((x % 14) - 7) + Math.abs((y % 14) - 7) > 4 });
      p.wear(0, 53, 320, 47, -0.9, 24, 11, 0.4).box(0, 50.5, 320, 3, GREENWARE, (_, __, ___, v) => 5.4 - v * 3, { ink: true }).fall(0, 53.5, 320, 3, -1.4);
      p.box(0, 97, 320, 3, GREENWARE, (_, __, ___, v) => 4 - v * 2.6, { ink: true });
      floor(p, 100, TILE, STUFF.teal, 21, 8);
      p.fall(0, 100, 320, 9, -2.2);
      door(p, 8, { words: 'HALL', seed: 5 });
      fridge(p);
      stove(p);
      // The hook board. You've been told.
      p.tone([152, 66, 196, 66, 196, 69, 152, 69], -1.4).box(151, 31, 43, 35, WALNUT, (_, __, u, v) => 4.8 - u * 0.9 - v * 0.7, { ink: true, edge: 1.4, grain: (x, y) => ((y - 62) % 23 === 0 ? -1.6 : cloud(x / 30, y / 2, 5) > 0.62 ? -0.8 : 0) });
      p.text('HANDS', 172.5, 37, STUFF.night, 0.6).text('OFF', 172.5, 44, ['#4a0818', '#7c0c1c', '#a01824'], 2);
      hook(p);
      for (const [x, y] of [[153, 33], [191, 33], [153, 63.5], [191, 63.5]]) p.dot(x, y, IRON, 6);
      // A counter with a sink in it, and cupboards that know what they hold.
      p.shadow(184, 104, 40, 3, 2.2).box(149, 79, 72, 25, WALNUT, (_, __, u) => 3.8 - u * 0.6, { ink: true, edge: 1, grain: (x, y) => (cloud(x / 2.4, y / 30, 14) > 0.64 ? -0.8 : 0) });
      for (const [x, label] of [[152, 'FORKS'], [175, 'STRING'], [198, 'OTHER']] as const) { p.box(x, 83, 20, 18, WALNUT, 2, { edge: -1.4 }).box(x + 1.5, 84.5, 17, 15, WALNUT, 4, { edge: 1.3 }).oval(x + 10, 97, 1.1, 1.1, BRASS, 6, { ink: true }); p.box(x + 10 - label.length * 1.35 - 1, 87, label.length * 2.7 + 2.5, 5, BONE, 5).text(label, x + 10.25, 89.5, STUFF.night, 1, { font: 'tiny' }); }
      p.box(147, 75.5, 76, 3.5, BONE, (x, _, __, v) => 5.8 - v * 3 + (cloud(x / 9, 1, 3) > 0.66 ? -0.9 : 0), { ink: true, edge: 1 });
      p.box(190, 73, 24, 3, ENAMEL, (_, __, ___, v) => 6 - v * 2, { ink: true }).line([209, 73, 209, 65, 206.5, 63, 203, 63.4, 202.5, 66.5], STUFF.chrome, 5.4, 3, { soft: true }).line([208.6, 72, 208.6, 65.4], STUFF.chrome, 7).oval(211.5, 69.5, 1.4, 1.4, STUFF.chrome, 5, { ink: true });
      // A knife block. It says so.
      p.fill([153, 75, 154.5, 67.5, 161, 66.5, 162.5, 75], MAHOGANY, (_, __, u) => 5 - u * 2, { ink: true, edge: 1.2 }); for (const x of [155.5, 157.5, 159.5]) p.line([x, 67, x - 0.6, 62.6], IRON, 4, 2);
      tin(p, 167, 75.5, 9, 11, STUFF.red, 'TEA'); tin(p, 178, 75.5, 9, 8.5, STUFF.teal, 'TIN');
      // One shelf, over the sink.
      p.tone([199, 45, 222, 45, 222, 48, 199, 48], -1.3).box(198, 42.5, 24, 2, WALNUT, 5, { ink: true, edge: 1 });
      tin(p, 200, 42.5, 10, 14, BRASS, 'SALT'); tin(p, 211.5, 42.5, 9, 11, STUFF.purple, 'NOT');
      // The dumbwaiter, and its rope.
      p.tone([226, 80, 258, 80, 258, 83, 226, 83], -1.3);
      p.box(224, 38, 32, 42, WALNUT, (_, __, u) => 4.8 - u * 1.2, { ink: true, edge: 1.4 }).box(227, 46.5, 26, 31, STUFF.night, 1, { edge: -0.8 }).box(228, 47.5, 24, 29, IRON, (x, _y, _, v) => 0.6 + v * 2 + (x % 8 === 0 ? -0.8 : 0), {});
      p.line([240, 47, 240, 66], BRASS, (_, y) => (y % 3 ? 4 : 2), 2).box(230, 66, 20, 10.5, WALNUT, 3.4, { ink: true, edge: 1.2 }).box(232, 68, 16, 8.5, STUFF.night, 0.6);
      plaque(p, 240, 42, 'UP');
      p.oval(260, 33.5, 2.2, 2.2, STUFF.chrome, 4.6, { ink: true }).line([260, 34, 260, 78], STUFF.cream, (_, y) => (y % 4 < 2 ? 5 : 3), 2);
      p.fill([258, 78, 262, 78, 263, 84, 257, 84], STUFF.red, (_, __, u) => 5.4 - u * 2.4, { ink: true, edge: 1 });
      door(p, 272, { words: 'YARD', wood: LAGOON, glass: 'night', seed: 8 });
      // Gingham, for the window in the door.
      for (const s of [0, 1]) p.fill(s ? [302, 41, 303, 41, 303, 56, 299, 52, 301, 46] : [281, 41, 284, 41, 285, 46, 282, 52, 281, 56], BONE, (x, y) => 5 - (((x >> 1) & 1) + ((y >> 1) & 1)) * 1);
      // The lamp, and whatever flew into it.
      p.line([180, 6, 180, 15], IRON, 3, 2).fill([167, 23.5, 171, 17.5, 176, 14.5, 184, 14.5, 189, 17.5, 193, 23.5], GREENWARE, (_, __, u, v) => 5 - u * 2 - v * 0.6, { ink: true, edge: 1.2 }).oval(180, 23.5, 12.6, 1.8, STUFF.lamp, (_, __, u) => 6.6 - Math.abs(u - 0.5) * 3, { glows: true }).ball(180, 25, 3, 2.6, STUFF.lamp, { glows: true }, 6);
      p.lamp(180, 26, 120, '#ffc45c', 0.72, 1, 1.9).lamp(180, 26, 40, '#ffe6a8', 0.4, 1, 1).lamp(180, 112, 120, '#ffb850', 0.5, 0.3, 1.3).lamp(124, 88, 26, '#ff7a2c', 0.5).lamp(124, 106, 30, '#ff7a2c', 0.45, 0.3, 1).lamp(308, 42, 30, '#5a78d0', 0.2);
      corners(p, 320, 0.5);
    },
  }],
  objects: {
    fridge: (p) => {
      p.fill([57, 100, 57, 42, 59, 37.5, 62, 35.5, 90, 35.5, 93, 37.5, 95, 42, 95, 100], STUFF.glass, (_, __, u, v) => 6.2 - u * 1.4 - v * 1.6, { glows: true, ink: true });
      // A block of ice at the top, which is how it gets its name.
      p.box(61, 38, 30, 13, STUFF.glass, (x, y, u) => 6.8 - u * 1.6 - ((x + y * 2) % 23 < 2 ? 1.8 : 0), { glows: true, edge: 1, ink: true }).text('ICE', 76, 44.5, STUFF.glass, 3.6);
      for (const y of [53, 76, 89]) p.box(59, y, 34, 1.5, STUFF.chrome, 5, { ink: true });
      // Jars. The labels are all in one hand.
      tin(p, 62, 89, 8, 8, GREENWARE, 'IT'); tin(p, 72, 89, 8, 10, STUFF.red, 'AND'); tin(p, 82, 89, 8, 7, BRASS, 'HIM');
      p.oval(70, 97, 7, 2, ENAMEL, 5, { ink: true, edge: 1 }).ball(70, 94.5, 5, 3, GREENWARE, { ink: true, grain: rough(1.4, 3, 3) }, 4).box(81, 92, 9, 6.5, STUFF.paper, 5, { ink: true, edge: 1 }).text('?', 85.5, 95.25, STUFF.red, 3, { font: 'tiny' });
      // The door, standing open toward us.
      p.fill([94, 35, 100, 32, 103, 33, 103, 108, 100, 109, 94, 102], ENAMEL, (_, __, u, v) => 5.6 - u * 3 - v * 0.8, { ink: true, edge: 1.3 }); for (const y of [52, 72, 92]) p.fill([95, y, 101, y + 1, 101, y + 4, 95, y + 2.5], ENAMEL, 3, { edge: 1.2 });
      p.lamp(76, 70, 34, '#a8e0ff', 0.4, 1, 0.8).lamp(76, 108, 34, '#a8e0ff', 0.35, 0.3, 1);
    },
    hookBoard: hook,
    ...Object.fromEntries(['butter', 'warmMilk', 'mustard', 'apple'].map((id) => [id, (p: Paint) => things[id](p, 73, 68.5)])),
    ...Object.fromEntries(['lantern', 'cellarKey', 'flashlight', 'skeletonKey', 'hatpin'].map((id) => [id, (p: Paint) => things[id](p, 173, 58.5)])),
  },
  live: (l, t) => {
    // Something in the pot is being kept warm. Nobody has said for whom.
    for (let i = 0; i < 9; i++) {
      const u = (t * 0.28 + i / 9) % 1;
      l.box(122 + Math.sin(t * 1.1 + i * 2.1 + u * 5) * (1 + u * 5), 45 - u * 34, 1 + u * 3, 1 + u * 2, '#e8ecdc', 0.26 * Math.sin(u * Math.PI));
    }
    if (drift(t * 5, 2) > 0.55) l.box(122, 46.5 + (Math.sin(t * 40) > 0 ? -0.5 : 0), 4, 1, '#3a384c');
    for (let i = 0; i < 7; i++) { const h = 2 + drift(t * 6 + i, i) * 6; l.box(112.5 + i * 3.5, 94 - h, 2, h, i & 1 ? '#ff9a3c' : '#ffc45c', 0.8).box(113 + i * 3.5, 94 - h * 0.6, 1, h * 0.6, '#fff0a8', 0.9); }
    for (const x of [116, 121, 126, 131]) l.box(x, 82, 1, 12.5, '#100e1a');
    l.glow(124, 90, 20, '#ff8030', 0.2 + 0.14 * drift(t * 5, 1));
    l.glow(180, 25, 40, '#ffc860', 0.16 + 0.05 * drift(t * 4, 7));
    // A moth.
    const [a, b] = [t * 3.1, t * 4.7];
    l.dot(180 + Math.cos(a) * 15 + Math.sin(b) * 4, 23 + Math.sin(a * 1.3) * 8, '#fff4d0', 1, 2);
    const d = (t * 0.55) % 1;
    if (d < 0.4) l.box(202, 67 + d * d * 38, 0.5, 1.5, '#cfeaf4');
    l.box(202, 66.5, 1, 0.5 + d * 1.5, '#cfeaf4', 0.9);
  },
};

