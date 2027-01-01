/** The title card. */
import { type Paint, STUFF, type Stuff, chance } from '../paint.ts';
import { drift } from '../live.ts';
import { type Art, gravel, hills, sky, trees } from './art.ts';

const FAR = ['#151440', '#1c1a4c', '#242058', '#2e2766', '#3a3074', '#4c3c86', '#65509a', '#8a6cac'];
const NEAR = ['#090b22', '#0d122e', '#121a3a', '#192644', '#22344e', '#2f4858', '#446462', '#6a8a70'];

const car = (p: Paint, x: number, y: number, c: Stuff, heads: number) => {
  p.shadow(x + 25, y + 11, 32, 3.4, 3);
  for (const d of [5, 38]) p.box(x + d, y + 7, 8, 5, STUFF.rubber, 2, { ink: true });
  p.fill([x + 8, y, x + 14, y - 10, x + 17, y - 11.5, x + 34, y - 11.5, x + 37, y - 10, x + 43, y], c, (_, __, u, v) => 4.6 - v * 2 - u, { ink: true, edge: 1 }).fill([x + 12, y - 1, x + 16.5, y - 9, x + 34.5, y - 9, x + 39, y - 1], STUFF.lamp, (_, __, u, v) => 3.4 - v * 2 - Math.abs(u - 0.5), { edge: -1 });
  // Two heads, close together.
  for (const d of heads ? [21.5, 27] : [25]) p.oval(x + d, y - 4.4, 2.2, 2.8, STUFF.night, 1).box(x + d - 3, y - 2, 6, 2, STUFF.night, 1);
  p.fill([x, y + 8, x + 0.5, y + 2, x + 4, y - 1, x + 47, y - 1, x + 50.5, y + 2, x + 51, y + 8], c, (_, __, u, v) => (v < 0.2 ? 6 : v < 0.4 ? 4.6 : 3) - u * 0.8, { ink: true, edge: 0.8 }).box(x + 2, y + 6, 47, 2.5, STUFF.chrome, (_, __, u, v) => 6 - v * 3 - u, { ink: true }).box(x + 21, y + 3, 9, 3, STUFF.cream, 5, { ink: true });
  for (const d of [2, 44.5]) p.box(x + d, y + 1.5, 4.5, 3, STUFF.red, 6, { ink: true, glows: true }).lamp(x + d + 2, y + 3, 11, '#ff4a3a', 0.55);
};

const DAMNED = ['#3c0c24', '#6a1428', '#98202c', '#c83830', '#ec6038', '#fc9450', '#ffc878', '#fff0c0'];
export const title: Art = {
  air: 'outdoors',
  light: { tint: '#ffffff', rim: '#ffffff', from: 1 },
  layers: [{
    depth: 1,
    paint: (p) => {
      sky(p, 320, 116, { stars: 1.3, moon: [276, 22, 13] });
      hills(p, 320, 113, FAR, 26, 3, 20);
      p.air('#c0bcf0', '#8a84d4');
      trees(p, 320, 116, 20, NEAR, 5, { mid: 3.4 });
      gravel(p, 320, 113);
      ([[14, STUFF.red, 1], [82, STUFF.teal, 1], [150, STUFF.gold, 0], [218, STUFF.purple, 1], [280, STUFF.brick, 1]] as const).forEach(([x, c, n]) => car(p, x - 6, 121, c, n));
      // Dripping, letter by letter.
      const at = { dx: 0, dy: 0 };
      p.sign('damned', 160, 79, '#12061c', 0, { fat: 3 }).sign('damned', 160, 79, '#12061c', 0, { ...at, dx: 3, dy: 5 });
      p.sign('damned', 160, 79, DAMNED, 1, { dx: 2, dy: 3, glows: true }).sign('damned', 160, 79, DAMNED, (v, x, y) => 6.9 - v * 5.6 + (chance(x >> 1, y >> 2, 4) - 0.5) * 0.8, { glows: true });
      p.sign('driveIn', 160, 27, '#12061c', 0, { fat: 3 }).sign('driveIn', 160, 27, '#12061c', 0, { dx: 3, dy: 4, fat: 1 });
      p.sign('ofThe', 161, 53, '#12061c', 0, { fat: 2 }).sign('ofThe', 160, 52, STUFF.cream, (v) => 6.6 - v * 2, { dx: 1, dy: 1, glows: true });
      const RIBBON = ['#0c1830', '#12283e', '#184050', '#1f5c66', '#2c7a7c', '#48a09a', '#8fd8c8', '#e0fff4'];
      for (const d of [-1, 1]) p.fill([160.5 + d * 44, 105, 160.5 + d * 62, 105, 160.5 + d * 57.5, 109.5, 160.5 + d * 62, 114, 160.5 + d * 44, 114], RIBBON, (_, __, u) => 2.4 - Math.abs(u - 0.5), { ink: true });
      p.box(108.5, 102.5, 104, 10, RIBBON, (_, __, ___, v) => 4 - v * 1.6, { ink: true, edge: 1, glows: true }).text('R E M A S T E R E D', 160.5, 107.5, ['#3a9a9a', '#8fe6df', '#f4fff8'], 7, { glows: true, shade: 3 });
    },
  }],
  live: (l, t) => {
    const weak = drift(t * 7, 3) > 0.8;
    l.put(weak ? 'drive dim' : 'drive', 60, 0, 200, 60, (p) => {
      if (!weak) p.sign('driveIn', 160, 27, ['#8a1848', '#c02a60'], 3, { fat: 1, glows: true });
      p.sign('driveIn', 160, 27, weak ? ['#5a1a3c', '#8a2c50', '#b04464'] : ['#e83a70', '#ff6c90', '#ffa8b4', '#fff0ec'], (v) => 6.4 - v * 4.4, { glows: true });
    });
    if (!weak) l.glow(160, 28, 120, '#ff3a6c', 0.3, 0.4);
  },
};
