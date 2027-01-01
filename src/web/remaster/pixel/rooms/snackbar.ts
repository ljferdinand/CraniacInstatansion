/** The snack bar: 320 by 136, and warmer than anything it sells. */
import { type Paint, S, STUFF, chance, cloud, planks } from '../paint.ts';
import { drift } from '../live.ts';
import { type Food, food } from '../things.ts';
import type { Art } from './art.ts';
import { floor, stud, tube, wayOut } from './indoors.ts';

const CORN = ['#6a3a2c', '#a8683c', '#d89c50', '#f0c470', '#fae09a', '#fff2c8', '#fffce8', '#ffffff'];
const LOCKER = ['#1e2440', '#2e385a', '#465272', '#60708e', '#7e90a8', '#a2b2c0', '#cad4d6', '#f4f8f0'];
const PANEL = ['#2c1428', '#4a2232', '#6c343a', '#8c4a3e', '#aa6444', '#c6824e', '#e0a464', '#f8cc8c'];

const quilt = (p: Paint, x: number, y: number, w: number, h: number) => p.box(x, y, w, h, STUFF.red, (a, b, u, v) => {
  const [i, j] = [((a + b) % 22 + 22) % 22, ((a - b) % 22 + 22) % 22];
  return 4.2 - v * 1.5 - u * 0.5 + (i === 0 || j === 0 ? -1.9 : i === 1 || j === 1 ? 1.1 : 0);
}, { ink: true });

export const snackBar: Art = {
  air: 'snackBar',
  light: { tint: '#fff0da', shade: '#d8a8a0', rim: '#fff0c0', from: 1, ground: 0.4 },
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#fff4e0', '#e0b4b0');
      p.box(0, 0, 320, 92, PANEL, (_, __, ___, v) => 2.6 + v * 1.5, { grain: planks(15, 8) }).wear(0, 10, 320, 76, -0.8, 30, 4, 0.45);
      // A ceiling, with tubes in it.
      p.box(0, 0, 320, 9, STUFF.purple, (x, y) => 1.8 + (chance(x, y, 7) > 0.85 ? 1 : 0) + (x % 48 === 0 ? -1.4 : 0), { edge: 0.8 }).fall(0, 9, 320, 8, -1.6);
      for (const x of [58, 196]) tube(p, x, 7, 74, ['#ffe8b0', '#fff8dc', '#ffffff']);
      p.box(0, 83, 320, 7, STUFF.cream, (_, __, ___, v) => 5 - v * 2.6, { edge: 1, ink: true });
      floor(p, 89.5, STUFF.cream, STUFF.red);
      p.fall(0, 89.5, 320, 12, -2.4);
      wayOut(p, 8, 31, STUFF.brick);
      // A strip of paper that has caught its share of flies.
      p.box(151, 9, 2.5, 21, STUFF.gold, (_, y, u) => 5 - u * 2 + Math.sin(y / 3) * 0.8, { ink: true });
      for (let i = 0; i < 9; i++) p.dot(151 + chance(i, 1, 3) * 2, 12 + chance(i, 2, 3) * 17, STUFF.night, 0).dot(151.5 + chance(i, 1, 3) * 2, 12 + chance(i, 2, 3) * 17, STUFF.night, 1);
      // A poster for paper, starring a roll of it.
      p.fill([56, 23.5, 112, 23, 112.5, 65, 57, 65], STUFF.teal, (x, y, _u, v) => 3.6 + v * 2.4 + (Math.floor(Math.atan2(y / S - 49, x / S - 84) * 5.1) % 2 ? 0.9 : 0), { ink: true, edge: 1 });
      p.box(57, 24, 54.5, 11.5, STUFF.red, 3, {}).sign('ply', 84.5, 30.3, STUFF.night, 0, { dx: 1, dy: 1 }).sign('ply', 84.5, 30.3, STUFF.cream, 6.4);
      p.fill([89, 45, 97, 47, 100, 53, 99, 61, 96, 59.5, 94, 61, 91, 55], STUFF.paper, (_, __, u) => 5.6 - u * 2, { soft: true, ink: true }).ball(84, 48.5, 10.5, 10.5, STUFF.paper, { ink: true }, 4.4).oval(84, 48.5, 3.6, 3.6, STUFF.wood, 3, { ink: true, edge: -1 });
      for (const d of [-5.5, 5.5]) p.oval(84 + d, 44, 1.3, 2, STUFF.night, 0).dot(83.5 + d, 43.2, STUFF.paper, 7);
      p.line([80.5, 53.5, 82, 55, 84, 55.6, 86, 55, 87.5, 53.5], STUFF.night, 0, 1);
      p.text('THE LONG SHOW', 84.5, 62, STUFF.night, 1, { font: 'tiny' });
      for (const x of [58.5, 110]) stud(p, x, 25, STUFF.red);
      // The menu.
      p.line([146, 9, 146, 13], STUFF.steel, 5).line([214, 9, 214, 13], STUFF.steel, 5).box(135, 12, 90, 23, STUFF.wood, 3.6, { edge: 1.3, ink: true }).box(137, 14, 86, 19, STUFF.night, (x, y) => 1.8 + (cloud(x / 12, y / 4, 6) > 0.62 ? 0.8 : 0), { edge: -0.8 });
      p.text('HOT DOGS', 140, 18.8, STUFF.gold, 5.4, { left: true }).text('30', 216, 18.8, STUFF.red, 5.4).text('WARM ICE', 140, 28.2, STUFF.glass, 6, { left: true }).text('45', 216, 28.2, STUFF.red, 5.4);
      for (let x = 184; x < 208; x += 2.5) p.dot(x, 21, STUFF.cream, 3).dot(x, 30.5, STUFF.cream, 3);
      // Paper cones for a machine that died.
      p.shadow(133, 73, 15, 2.4, 1.6);
      p.box(121, 43, 24, 30, STUFF.teal, (_, __, u) => 5.6 - u * 2, { edge: 1.3, ink: true }).box(123.5, 45.5, 19, 9, STUFF.paper, 5.6, { edge: 1 }).sign('sno', 133, 50, STUFF.red, 3.6);
      p.box(126, 57, 14, 15, STUFF.night, 1, { edge: -1.4 });
      for (let k = 0; k < 5; k++) p.fill([128, 57.5 + k * 2.4, 138, 57.5 + k * 2.4, 134, 66 + k * 1.3, 132, 66 + k * 1.3], STUFF.paper, (_, __, u) => 6 - u * 2.6, { ink: true });
      // The counter, and behind it the reason for the smell.
      p.shadow(176, 105, 68, 5, 2.2);
      quilt(p, 121, 78, 110, 26);
      for (let x = 126.5; x < 230; x += 11) for (const y of [84, 95]) stud(p, x, y - 0.5, STUFF.gold);
      p.box(121, 101, 110, 3.5, STUFF.chrome, (_, __, _u, v) => 5 - v * 3, { ink: true }).fall(121, 79, 110, 5, -1.8);
      p.fill([116, 72.5, 236, 72.5, 239, 76, 239, 79, 113, 79, 113, 76], STUFF.chrome, (x, _, __, v) => (v < 0.3 ? 6.6 : v < 0.5 ? 5.4 : v < 0.62 ? 7 : v < 0.82 ? 3.4 : 2) + (cloud(x / 22, 1, 4) > 0.65 ? -0.9 : 0), { ink: true });
      popcorn(p);
      // Ketchup, mustard, napkins.
      p.box(182, 64.5, 9, 8, STUFF.chrome, (x) => 5 - (x % 4 === 0 ? 1.6 : 0), { ink: true, edge: 1 }).box(184, 66, 5, 3, STUFF.paper, 6);
      for (const [x, c] of [[192.5, STUFF.red], [196, STUFF.gold]] as const) p.box(x, 66, 2.5, 6.5, c, (_, __, u) => 5.4 - u * 2, { ink: true }).fill([x + 0.5, 66, x + 1.25, 63, x + 2, 66], c, 5, { ink: true });
      p.box(151, 69, 12, 3.5, STUFF.cream, 5, { ink: true, edge: 1 }).fill([153, 69, 155, 66.5, 160, 66.5, 161.5, 69], STUFF.wood, 5, { ink: true }).line([154, 68, 160.5, 68], STUFF.red, 4).line([155, 67.3, 158, 67.8, 160, 67], STUFF.gold, 6);
      // Where they keep everything they've run out of.
      p.shadow(280, 104, 32, 4, 2.4);
      p.box(255, 39, 50, 65, LOCKER, (_, __, u) => 4.4 - u * 1.2, { edge: 1.3, ink: true });
      for (const x of [257.5, 281]) p.box(x, 42.5, 21.5, 58, LOCKER, (_, __, u, v) => 4.4 - u * 1 - v * 0.5, { edge: 1.3, ink: true, grain: (a, b) => (cloud(a / 5, b / 22, 9) > 0.7 ? -0.8 : 0) }).box(x + 4, 90, 13.5, 1, LOCKER, 1.4).box(x + 4, 92.5, 13.5, 1, LOCKER, 1.4).box(x + 4, 95, 13.5, 1, LOCKER, 1.4);
      p.text('SUP', 268.5, 53, LOCKER, 0.6).text('PLY', 292, 53, LOCKER, 0.6).box(276, 69, 2, 8, STUFF.gold, 5.4, { edge: 1, ink: true }).box(282, 69, 2, 8, STUFF.gold, 5.4, { edge: 1, ink: true });
      p.box(259, 31.5, 15, 7.5, STUFF.wood, (_, y) => 4 - (y % 5 === 0 ? 1.4 : 0), { ink: true, edge: 1 }).text('CUPS', 266.5, 35.5, STUFF.night, 1, { font: 'tiny' }).box(277, 34, 12, 5, STUFF.wood, 3.4, { ink: true, edge: 1 }).box(292, 33, 9, 6, STUFF.teal, 4, { ink: true, edge: 1 });
      // Mopped into a corner.
      p.box(311, 46, 2, 54, STUFF.wood, (_, __, u) => 5.4 - u * 3, { ink: true }).fill([307, 104, 309, 98, 315, 98, 318, 104], STUFF.paper, (x) => 3.4 + (x % 3 ? 0.8 : -1.4), { ink: true });
      p.lamp(95, 8, 92, '#ffe2a0', 0.55, 0.8, 1.6).lamp(233, 8, 92, '#ffe2a0', 0.55, 0.8, 1.6).lamp(214, 54, 34, '#ffcf70', 0.5, 1, 1).lamp(160, 112, 130, '#ffdca0', 0.35, 0.28, 1);
    },
  }],
  objects: {
    cabinet: (p) => {
      p.box(257, 41, 46, 61, STUFF.night, (_, __, ___, v) => 2.6 - v * 1.4, { ink: true });
      for (const y of [63, 85]) p.box(258, y, 44, 2.5, LOCKER, 4.6, { edge: 1.3, ink: true }).tone([258, y + 2.5, 302, y + 2.5, 302, y + 5, 258, y + 5], -1);
      p.box(286, 75, 12, 10, STUFF.wood, (_, y) => 4 - (y % 6 === 0 ? 1.6 : 0), { ink: true, edge: 1 }).box(261, 79, 9, 6, STUFF.teal, 4, { ink: true, edge: 1 }).oval(265, 98.5, 6, 3, STUFF.paper, 3.6, { ink: true, edge: 1 }).line([290, 42, 290, 56], STUFF.cream, 4, 1).oval(290, 57, 1.5, 1.5, STUFF.night, 1);
      // A cobweb.
      for (const pts of [[258, 42, 267, 50], [258, 48, 264, 42], [258, 53, 269, 42]]) p.line(pts, STUFF.steel, 4);
      for (const s of [-1, 1]) p.fill(s < 0 ? [257, 41, 246, 37, 246, 106, 257, 102] : [303, 41, 314, 37, 314, 106, 303, 102], LOCKER, (_, __, u) => (s < 0 ? 5.6 - u * 1.6 : 3.4 - u * 0.8), { edge: 1.2, ink: true });
    },
    ...Object.fromEntries((['pickles', 'sardines', 'marshmallows', 'licorice'] as Food[]).map((id) => [id, (p: Paint) => food(p, id, 278, 63)])),
  },
  live: (l, t) => {
    // It never stops.
    for (let i = 0; i < 9; i++) {
      const u = (t * (0.9 + (i % 3) * 0.2) + i * 0.37) % 1;
      const [x, y] = [206 + ((i * 47) % 16) + Math.sin(i) * u * 3, 59 - 4 * u * (1 - u) * (8 + (i % 4) * 1.6)];
      l.box(x - 0.5, y, 2, 1.5, '#f0c470').box(x, y - 0.5, 1, 1.5, '#fff2c8').dot(x, y, '#ffffff');
    }
    l.glow(214, 52, 26, '#ffc060', 0.24 + 0.1 * drift(t * 7, 3));
    if (drift(t * 11, 9) > 0.8) l.box(0, 0, 320, 136, '#1e0f2d', 0.1);
  },
};

function popcorn(p: Paint): void {
  p.fill([199, 36, 202, 33, 226, 33, 229, 36], STUFF.gold, 4.6, { ink: true, edge: 1 }).box(200, 36, 28, 36.5, STUFF.red, (_, __, u) => 4.6 - u * 1.8, { edge: 1.3, ink: true });
  p.sign('pop', 214.5, 41, STUFF.brick, 0, { dx: 1, dy: 1 }).sign('pop', 214.5, 41, STUFF.cream, 6.4);
  p.box(202.5, 45.5, 23, 17.5, STUFF.lamp, (_, __, u, v) => 5.6 - Math.hypot(u - 0.5, v - 0.2) * 1.8, { glows: true, edge: -1 }).fill([210, 46, 218, 46, 217, 50, 211, 50], STUFF.chrome, 5, { ink: true });
  for (let i = 0; i < 90; i++) { const x = 204 + chance(i, 1, 12) * 20; p.ball(x, 62 - chance(i, 2, 12) * (4.5 + 2 * Math.sin((x - 204) / 6.4)), 1.1, 1, CORN, { grain: (a, b) => (chance(a, b, i) - 0.5) * 1.6 }, 4); }
  p.line([203.5, 47, 203.5, 61], STUFF.chrome, 7).line([208, 47, 205, 54], STUFF.chrome, 7).box(202, 65, 24, 6, STUFF.brick, 2.4, { edge: -1.2 });
  for (const x of [202, 224]) stud(p, x - 0.5, 34.5, STUFF.gold);
}
