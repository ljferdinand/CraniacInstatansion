/** Behind the house: 320 by 136, with a well and a sandbox. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import { type Live, drift } from '../../live.ts';
import { type Art, grass, hills, signpost, sky } from '../art.ts';
import { BONE, BRASS, IRON, LAGOON, STONE, WINE, door } from './house.ts';
import { LAWN, TIMBER, TRIM, lawn, siding, stones } from './porch.ts';

const SAND = ['#4a2c3c', '#6e4440', '#966446', '#bc8850', '#dcae66', '#f0cc88', '#fce6b4', '#fff6dc'];
const MID = ['#0d0e2c', '#12143a', '#181a48', '#202256', '#2a2c64', '#383a74', '#4c4e86', '#6c6ca0'];

function well(p: Paint): void {
  p.shadow(164, 107, 42, 4, 2.8);
  // The crank's on the far side. It turns by itself when the bucket's heavy.
  for (const x of [136, 187]) p.box(x, 50, 5, 36, TIMBER, (a, b, u) => 5.6 - u * 2.8 + (cloud(a / 2, b / 14, 3) > 0.64 ? -0.9 : 0), { ink: true });
  p.box(139, 60, 50, 4.5, TIMBER, (x, _, __, v) => 5.4 - v * 3 + (x % 7 === 0 ? -1 : 0), { ink: true }).box(158, 59.6, 12, 5.4, BRASS, (x, _, __, v) => 4.6 - v * 2.4 - (x % 3 === 0 ? 1.4 : 0), { ink: true }).line([192, 62, 200, 62, 200, 69, 204, 69], IRON, 4.6, 3);
  p.line([164, 65, 164, 84], BRASS, (_, y) => (y % 3 ? 4.6 : 2.4), 2);
  p.fill([126, 52, 164, 31, 202, 52, 198, 55, 130, 55], WINE, (_x, _y, u) => 5.2 - u * 2, { ink: true, edge: 1.3, grain: (x, y) => { const r = Math.floor(y / 6); return (y % 6 === 0 ? -1.5 : y % 6 === 1 ? 0.6 : 0) + ((x + (r & 1) * 5) % 10 === 0 ? -1.1 : 0) + (chance(Math.floor((x + (r & 1) * 5) / 10), r, 9) - 0.5) * 1.4; } }).ball(164, 30.5, 2, 2, BRASS, { ink: true }, 4);
  p.oval(164, 85, 31, 6, STONE, (_x, _y, u, v) => 5.4 - u * 1.2 - v, { ink: true, edge: 1.2, grain: (x, y) => (Math.floor(Math.atan2(y / S - 85, (x / S - 164) / 5) * 5) % 2 === 0 ? 0.5 : -0.4) }).oval(164, 85, 25, 4.2, STUFF.night, (_, __, ___, v) => 1.6 - v * 1.6);
  p.fill([133, 86, 138, 89.4, 150, 91, 164, 91.6, 178, 91, 190, 89.4, 195, 86, 195, 104, 190, 107, 138, 107, 133, 104], STONE, (_, __, u, v) => 4.8 - Math.abs(u - 0.35) * 2.6 - v * 0.8, { ink: true, grain: (x, y) => { const r = Math.floor((y - 172) / 10); const wide = 24 + Math.floor(chance(r, 1, 5) * 8); const at = x + chance(r, 2, 5) * 30; const f = (y - 172) % 10; return (f === 0 || Math.floor(at) % wide === 0 ? -2 : f === 1 ? 0.8 : 0) + (chance(Math.floor(at / wide), r, 6) - 0.5) * 1.6 + (cloud(x / 4, y / 4, 7) > 0.7 ? -0.8 : 0); } });
  grass(p, 132, 196, 108, 4, 8, LAWN, 3.4);
  p.tone([149, 101, 181, 101, 181, 103, 149, 103], -1.2).box(148, 90.5, 32, 11, STUFF.cream, (x, y) => 4.6 + (cloud(x / 22, y / 1.5, 33) > 0.66 ? -1 : 0), { ink: true, edge: 1.3 }).text('ASK', 164.25, 96, STUFF.brick, 0.6); for (const x of [150, 177.5]) p.dot(x, 92.5, IRON, 6);
}
function sandbox(p: Paint): void {
  p.shadow(89, 109, 32, 3.4, 2.4);
  // Very well raked, except in the middle.
  p.fill([62, 97, 66, 89.6, 112, 89.6, 116, 97, 116, 100, 62, 100], SAND, (x, y, u, v) => 4.4 - v * 0.6 - u * 0.5 + (chance(x, y, 4) - 0.5) * 1.2 + (Math.hypot((x / S - 89) / 20, (y / S - 95) / 5) > 1 ? (y % 3 === 0 ? -1 : 0.3) : 0), { ink: true });
  p.oval(89, 95.4, 19, 4.4, SAND, (x, y, _u, v) => 5.2 - v * 2.6 + (chance(x, y, 5) - 0.5) * 1.4).oval(89, 95, 13, 2.6, SAND, (_, __, ___, v) => 1 + v * 2);
  p.box(63, 87.6, 52, 2.6, STUFF.wood, 3.6, { ink: true, edge: 1 });
  p.box(60.5, 97.5, 57, 11, STUFF.wood, (_, __, u, v) => 4.8 - u * 0.9 - v * 0.9, { ink: true, edge: 1.5, grain: (x, y) => (cloud(x / 26, y / 1.6, 6) > 0.64 ? -0.9 : 0) }); for (const x of [60, 112.5]) p.box(x, 96.5, 5.5, 13, STUFF.wood, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1.2 }).dot(x + 2, 99, IRON, 6).dot(x + 2, 106, IRON, 6);
  p.box(72, 98.5, 34, 9, STUFF.cream, 5, { ink: true, edge: 1 }).text('SAND', 89.25, 102, STUFF.brick, 0.6).box(81, 106, 16, 0.5, STUFF.night, 2.4);
  // A bucket, and a spade with a bite out of it.
  p.fill([121, 101, 131, 101, 129.6, 109, 122.4, 109], STUFF.red, (_, __, u) => 5.4 - u * 2.6, { ink: true, edge: 1 }).oval(126, 101, 5, 1.2, STUFF.red, 2, { ink: true }).line([121.4, 101, 123, 97, 129, 97, 130.6, 101], STUFF.chrome, 5);
}
const PEGS = [225, 251, 273, 291];
/** The washing. It's flapping, and there isn't any wind. */
function washing(l: Live, t: number): void {
  const wave = (k: number) => Math.round(Math.sin(t * 1.6 + k * 1.3) * 1.5 * 2) / 2;
  const sheet = (name: string, x: number, w: number, h: number, paint: (p: Paint, b: number) => void, k: number) => {
    const b = wave(k);
    l.put(`yard ${name} ${b}`, x - 6, 38, w + 14, h + 12, (p) => { p.air('#c8c8ee', '#8c86cc'); paint(p, b); });
  };
  const linen = (x: number, w: number, h: number, eyes: boolean) => (p: Paint, b: number) => {
    p.fill([x, 43, x + w, 43.5, x + w + b * 0.6, 43 + h * 0.5, x + w + b * 1.6, 43 + h, x + w * 0.66 + b * 1.4, 44.5 + h, x + w * 0.33 + b * 1.6, 42.5 + h, x + b * 1.4, 43.6 + h, x + b * 0.5, 43 + h * 0.5], BONE, (_a, _c, u, v) => 5.4 - v * 0.8 - u * 0.6 + Math.sin(u * 13 + v * 2 + b) * 0.9, { ink: true });
    if (eyes) for (const d of [0.3, 0.68]) p.oval(x + w * d + b * 0.3, 52, 1.7, 2.4, STUFF.night, 0.6);
  };
  sheet('sheet', 223, 21, 32, linen(223, 21, 30, false), 0);
  sheet('vest', 249, 16, 20, (p, b) => p.fill([251, 43, 254, 43, 255, 47, 259, 47, 260, 43, 263, 43, 264, 49, 262.6, 52, 264 + b, 64, 250 + b, 64, 251.4, 52, 250, 49], STUFF.red, (_, c, u, v) => 5 - u * 1.8 - v * 0.8 + (c % 3 === 0 ? -0.5 : 0), { ink: true, edge: 1 }).line([257, 47.5, 257 + b, 63.5], STUFF.red, 1.6).dot(258, 53, BRASS, 6).dot(258, 58, BRASS, 6), 1);
  sheet('towel', 272, 9, 14, (p, b) => p.fill([273, 43, 280, 43, 280 + b, 55, 273 + b, 55.4], STUFF.teal, (_, c, u) => 5.4 - u * 1.6 - (c > 105 && c < 108 ? 2 : 0), { ink: true, edge: 1 }), 2);
  sheet('ghost', 287, 20, 32, linen(287, 19, 29, true), 3);
  for (const x of PEGS) for (const d of [1, x === 273 ? 5 : x === 251 ? 10 : 15]) l.box(x + d - 1, 41, 1, 3.5, '#d09a5e').box(x + d, 41, 0.5, 3.5, '#582e36');
}

/** All that's in front of the sky. */
function near(p: Paint): void {
  p.air('#b6b4e2', '#7a74c0');
  for (let x = 316; x > 76; x -= 7.4) p.fill([x, 102, x, 86 + Math.sin(x * 1.3), x + 1.6, 83 + Math.sin(x * 1.3), x + 3.2, 86 + Math.sin(x * 1.3), x + 3.2, 102], TIMBER, (_, __, u) => 3.8 - u * 1.6, { ink: true }); for (const y of [90, 97]) p.box(78, y, 242, 1.5, TIMBER, 3.2, { ink: true });
  lawn(p, 320, 99, 7); grass(p, 78, 320, 103, 6, 9, LAWN, 3);
  siding(p, -2, 80, 100, 9); p.box(73, 0, 5, 101, TRIM, (_, __, u) => 5 - u * 1.8, { ink: true }).fall(78, 0, 1, 1, 0);
  p.box(-2, 96, 82, 8, STONE, (_, __, ___, v) => 3.6 - v * 1.4, { ink: true, edge: 1, grain: (x, y) => ((x + Math.floor(y / 9) * 13) % 27 < 1 || y % 9 === 0 ? -1.8 : 0) });
  door(p, 16, { wood: LAGOON, frame: TRIM, glass: 'lit', mid: 3.8, seed: 78 });
  p.box(12, 104, 48, 3.5, STONE, (_, __, ___, v) => 5.4 - v * 2.4, { ink: true, edge: 1 });
  sandbox(p); well(p);
  for (const x of [215, 311]) p.box(x, 38, 4, 68, TIMBER, (_, __, u) => 5.4 - u * 2.6, { ink: true }).box(x - 4, 40, 12, 2.5, TIMBER, 4.6, { ink: true });
  p.line([217, 41.5, 240, 42.6, 264, 43, 290, 42.6, 313, 41.5], BONE, 5, 1, { soft: true });
  stones(p, 300, 107, 232, 137, 34, 46, 12); signpost(p, 289, 78, '<->', 106);
  p.lamp(36, 52, 44, '#ffb85c', 0.8, 1, 1.7).lamp(38, 112, 56, '#ffac50', 0.75, 0.3, 1.9).lamp(190, 110, 150, '#a8b4ff', 0.3, 0.3, 1.2);
}
const LIGHT: Art['light'] = { tint: '#d2d0f2', shade: '#827cc6', rim: '#c8d4ff', from: 1, ground: 0.55 };
const fireflies = (l: Live, t: number) => { for (let i = 0; i < 12; i++) { const q = Math.sin(t * (0.5 + chance(i, 1, 4)) + i * 2.3); if (q > 0) l.dot(84 + chance(i, 2, 4) * 226 + Math.sin(t * 0.3 + i) * 12, 84 + chance(i, 3, 4) * 40 + Math.cos(t * 0.4 + i) * 5, '#d8ff80', q, 2); } };

export const yard: Art = {
  air: 'outdoors', light: LIGHT,
  lamps: [{ x: 36, y: 60, r: 80, color: '#ffb85c', power: 0.5 }],
  layers: [{ depth: 1, paint: (p) => {
    sky(p, 320, 108, { stars: 1.5, clouds: 1 });
    // Two long hills that were probably always there.
    hills(p, 320, 103, MID, 26, 31, 0);
    near(p);
  } }],
  live: (l, t) => { washing(l, t); fireflies(l, t); l.glow(37, 54, 26, '#ffc060', 0.12 + 0.04 * drift(t * 3, 1)); },
};

const HIDE = ['#06061a', '#0b0a24', '#12112f', '#1b193e', '#282450', '#3a3466', '#564c82', '#8276a4'];
/** The same yard on one kind of night, when the hills have gone. */
export const flatYard: Art = {
  air: 'outdoors', light: LIGHT, lamps: yard.lamps,
  layers: [{ depth: 1, paint: (p) => { sky(p, 320, 108, { stars: 1.5, clouds: 1 }); near(p); } }],
  objects: {
    /** Something behind the house stands up, and goes on standing up. It has rings, like a tree, and nothing else to compare it to. */
    rising: (p, state) => {
      const top = state === 1 ? 46 : 12;
      const edge = (x: number) => top + ((x - 214) / 18) ** 2 * 0.9;
      const pts: number[] = [];
      for (let x = 78; x <= 322; x += 1) pts.push(x, Math.min(108, edge(x)));
      p.fill([78, 110, ...pts, 322, 110], HIDE, (x, y) => {
        const d = y / S - edge(x / S);
        const ring = ((d % 13) + 13) % 13;
        return 4 - d / 60 - Math.abs(x / S - 190) / 90 + (d < 1 ? 3 : d < 3 ? 1.4 : 0) + (ring < 1.6 ? -1.9 : ring < 3.4 ? 1.1 : ring > 10.5 ? -0.8 : 0) + (cloud(x / 9, y / 3, 6) - 0.5) * 1.5;
      }, { ink: true });
      // Hair, each as long as a car.
      for (let i = 0; i < 60; i++) { const x = 84 + chance(i, 1, 7) * 232; const y = edge(x) + 4 + chance(i, 2, 7) * 80; if (y < 98) p.line([x, y, x + (x - 214) / 40, y - 3 - chance(i, 3, 7) * 3], HIDE, 5.6); }
      near(p);
    },
  },
  live: (l, t, on) => {
    washing(l, t);
    l.glow(37, 54, 26, '#ffc060', 0.12 + 0.04 * drift(t * 3, 1));
    if (!on.rising) return;
    // Sand, running off it.
    for (let i = 0; i < 70; i++) { const u = (t * (0.3 + chance(i, 1, 8) * 0.3) + chance(i, 2, 8)) % 1; const x = 90 + chance(i, 3, 8) * 226; const top = (on.rising === 1 ? 46 : 12) + ((x - 214) / 18) ** 2 * 0.9; const y = top + u * u * 90; if (y < 82) l.box(x, y, 0.5, 2, '#d0a870', 0.55); }
  },
  over: (l, t, on) => { if (on.rising) for (let i = 0; i < 8; i++) { const u = (t * 0.25 + i / 8) % 1; l.box(80 + ((i * 37) % 236), 104 - u * 10, 10 + u * 16, 2, '#a08878', 0.16 * (1 - u)); } },
};
