/** The bottom of the harbor, past the mud: 320 by 136. There is a plug. */
import { type Paint, S, STUFF, chance, cloud, rough } from '../../paint.ts';
import type { Art } from '../art.ts';
import { BELOW, reefs, still } from './floor.ts';
import { BRASS, ICE, IRON, MUD, NAVY, POOL, SEA, SHELL, barnacles, fog, glitter, harborSky, mudflats, ripple, starfish, weed } from './town.ts';

const BONE = ['#2c2440', '#50425a', '#7c6a74', '#a8948c', '#ccb8a0', '#e6d8b8', '#f8f0d4', '#ffffff'];
const ABYSS = ['#01020a', '#020514', '#040a22', '#071434', '#0c244c', '#163f66', '#2c6c84', '#7cc0bc'];
/** As thick as a kid, every link. It goes up. Nobody has found what it goes up to. */
function chain(p: Paint, from: number, to: number): void {
  for (let y = from, i = Math.round(from / 9); y < to; y += 9, i++) {
    if (i % 2) p.box(176.5, y, 4, 11, IRON, (_, __, u) => 7 - u * 4, { ink: true, edge: 1 });
    else p.oval(178.5, y + 5.5, 5, 7, IRON, (_, __, u, v) => 7 - u * 3.4 - v * 1.4, { ink: true, edge: 1, holes: (a, b) => Math.hypot((a / S - 178.25) / 2, (b / S - y - 5.4) / 4) < 1 });
  }
}
/** Iron, with a ring in it, and rivets, and something stamped round the rim in a hand nobody reads. */
function plug(p: Paint, y: number): void {
  p.oval(178.5, y + 6, 41, 11.4, IRON, (_, __, u, v) => 2.6 - u + v, { ink: true }).oval(178.5, y + 2, 41, 11.4, IRON, (x, yy, u, v) => 5 - u * 1.8 - v * 0.8 + (cloud(x / 9, yy / 3, 3) - 0.5) * 2, { ink: true, edge: 1.3 }).oval(178.5, y + 1.6, 33, 8.6, IRON, (_, __, _u, v) => 2.4 + v * 1.6, { ink: true }).oval(178.5, y + 2.4, 32, 7.8, IRON, (x, yy, u) => 4.6 - u * 1.6 + (cloud(x / 7, yy / 3, 8) - 0.5) * 2.4);
  for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.2832; p.oval(178.5 + Math.cos(a) * 37, y + 2 + Math.sin(a) * 10, 1.3, 0.9, IRON, 6.4, { ink: true }); }
  for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.2832; p.box(178.5 + Math.cos(a) * 28, y + 2.2 + Math.sin(a) * 6.6, 1 + (k % 3) * 0.5, 1, BRASS, 4.4); }
  p.oval(178.5, y, 9, 3.6, IRON, (_, __, u, v) => 6.6 - u * 2 - v * 2, { ink: true, edge: 1, holes: (a, b) => Math.hypot((a / S - 178.5) / 4.6, (b / S - y) / 1.4) < 1 });
  barnacles(p, 148, y + 3, 26, 5, 8, 2); weed(p, 214, y + 1, 5, 9, 3);
}
const tag = (p: Paint) => p.line([181, 52, 188, 57], STUFF.chrome, 6, 1).box(186, 56, 28, 21, BRASS, (_, __, u, v) => 5.8 - u * 1.4 - v, { ink: true, edge: 1.4, grain: rough(0.7, 3) }).text('NO', 200.25, 64, NAVY, 1, { font: 'big' }).box(191, 71.5, 18, 0.5, NAVY, 2).box(191, 73.5, 12, 0.5, NAVY, 2).oval(188.5, 58.5, 1, 1, STUFF.night, 0);

export const deep: Art = {
  air: 'deep', light: { ...BELOW, tint: '#a8ccd8', shade: '#4c64a4' }, lamps: [{ x: 178, y: 30, r: 90, color: '#a0e8e0', power: 0.2 }],
  layers: [
    { depth: 0.6, paint: (p, w) => harborSky(p, w, 42, { stars: 2, glow: 0.6, seed: 55 }) },
    { depth: 1, paint: (p) => {
      // The rest of the sea, standing there like a wall, with a light on top of it. It's waiting to be asked.
      p.box(0, 39, 320, 38, SEA, (x, y, _, v) => 5.6 - v * 4.6 + Math.sin(y * 0.7 + cloud(x / 24, y / 5, 3) * 10) * 0.7 + (cloud(x / 4, y / 30, 5) - 0.5) * 1.8, { glows: true });
      for (let i = 0; i < 16; i++) { const x = chance(i, 1, 8) * 320; p.fill([x, 40, x + 4 + chance(i, 2, 8) * 8, 40, x + 2 + chance(i, 3, 8) * 10, 70], SEA, (_, __, ___, v) => 5.6 - v * 4, { glows: true, holes: (a, b) => ((a + b) & 1) === 0 }); }
      p.box(0, 37.5, 320, 2.5, ICE, (x, _, __, v) => 7 - v * 2 + (cloud(x / 12, 1, 2) - 0.5) * 2, { glows: true, holes: (x, y) => y < 76 && cloud(x / 9, 2, 6) < 0.5 }).lamp(160, 40, 200, '#a0f0e0', 0.35, 0.3, 1.5);
      // Something in there, going the other way, very large.
      p.fill([216, 60, 232, 54, 256, 53, 282, 57, 300, 60, 312, 54, 309, 62, 313, 69, 300, 64, 272, 68, 240, 68, 224, 65], SEA, (_, __, ___, v) => 0.6 + (1 - v) * 1.4, { glows: true, soft: true });
      p.air('#b4d4da', '#5870b4');
      mudflats(p, 320, 74, 136, { moon: 178, seed: 33, wet: 1 }); reefs(p, 320, 79, 9, 21, 1.8);
      // Ribs of something that was only passing through.
      p.shadow(86, 102, 62, 4, 2.6);
      for (let i = 0; i < 5; i++) { const [x, h] = [46 + i * 18, [32, 42, 47, 42, 29][i]]; const q: number[] = []; for (let k = 0; k <= 8; k++) q.push(x + 12 * Math.sin((k / 8) * 2.5), 97 - (k / 8) * h); p.line(q, BONE, 0, 9, { soft: true }).line(q, BONE, (a, b) => 5.4 - (a / S - x) * 0.1 + (97 - b / S) * 0.03 + (cloud(a / 3, b / 9, 4) - 0.5) * 2, 7, { soft: true }).line(q.map((v, j) => (j % 2 ? v : v - 1)), BONE, 7, 1, { soft: true }); }
      for (let x = 36, i = 0; x < 136; x += 9.4, i++) p.fill([x, 96, x + 2, 93.4, x + 6.6, 93.4, x + 8.6, 96, x + 8, 101, x + 1, 101], BONE, (_, __, u, v) => 6 - u - v * 2, { ink: true, edge: 1 }).fill([x + 3, 93.4, x + 4.3, 89.6 - (i % 2), x + 5.6, 93.4], BONE, 5, { ink: true });
      p.fill([14, 104, 16, 94, 24, 88, 34, 90, 37, 98, 34, 105, 24, 107], BONE, (_, __, u, v) => 6 - u * 1.4 - v * 1.6, { ink: true, edge: 1.2, soft: true }).oval(25, 96, 4, 3.6, STUFF.night, 0.4, { ink: true }).line([15, 103, 22, 104.4, 31, 103], BONE, 1, 1); weed(p, 62, 66, 5, 18, 4); barnacles(p, 40, 94, 90, 6, 14, 6);
      plug(p, 101); chain(p, 0, 98); tag(p);
      weed(p, 300, 108, 9, 34, 3, -1); weed(p, 254, 104, 6, 20, 6, -1); weed(p, 138, 106, 4, 14, 8, -1);
      still(p, 272, 122, 22, 4); starfish(p, 236, 126, 5); starfish(p, 112, 118, 4, STUFF.purple);
      for (const [i, [x, y, w]] of [[12, 131, 20], [20, 125, 17], [29, 119.6, 15], [35, 114.6, 13], [42, 110.4, 11]].entries()) p.shadow(x, y + 1.6, w * 0.6, 1.4, 2).fill([x - w / 2, y, x - w * 0.36, y - 1.6, x + w * 0.4, y - 1.8, x + w / 2, y + 0.4, x + w * 0.34, y + 2, x - w * 0.4, y + 1.8], i % 2 ? IRON : SHELL, (_, __, u, v) => 6.4 - u - v * 2, { ink: true, edge: 1 });
      p.wash('#030818', (x, y) => 0.5 * Math.max(0, (y - 114) / 30) + 0.4 * Math.max(0, 1 - Math.min(x, 320 - x) / 70));
    } },
  ],
  objects: {
    chain: (p, state) => {
      const rim = (ry: number) => p.oval(178.5, 107, 46, ry + 1.6, MUD, (_, __, ___, v) => 1.6 + v * 3.6, { ink: true });
      if (state === 1) {
        rim(15); p.oval(178.5, 107, 44, 14.4, POOL, (x, y) => { const r = Math.hypot((x / S - 178.5) / 44, (y / S - 107) / 14.4); return 5.6 - (1 - r) * 5 + Math.sin(r * 34) * 1; }, { glows: true, ink: true });
        plug(p, 92); chain(p, 0, 90); tag(p);
      } else {
        const deepest = state === 3;
        rim(deepest ? 18.6 : 16);
        p.oval(178.5, 107, 44, deepest ? 18 : 15.4, ABYSS, (x, y) => {
          const [u, v] = [(x / S - 178.5) / 44, (y / S - (deepest ? 109 : 107)) / (deepest ? 18 : 15.4)];
          const r = Math.hypot(u, v); const a = Math.atan2(v, u) / 6.2832;
          return deepest ? (r < 0.72 ? 0 : (r - 0.72) * 18 + (((a * 30 + r * 3) % 1 + 1) % 1 > 0.7 ? 1.8 : 0)) : Math.max(0, r * 7.2 - 0.9) + (((a * 3 + Math.log(r + 0.1) * 2.2 + 9) % 1) > 0.55 ? 1.5 : 0) * r;
        }, { glows: true, ink: true });
        chain(p, 0, deepest ? 74 : 68); if (deepest) p.fill([176, 82, 177, 76, 179, 79, 181, 75, 181, 83], IRON, 6, { ink: true }); tag(p);
      }
    },
  },
  live: (l, t, on) => {
    const s = on.chain ?? 0;
    glitter(l, t, 0, 320, 84, 130, 20, 178); glitter(l, t, 0, 320, 40, 52, 26);
    // The top of the sea leans over, a little, to look.
    for (let x = 0; x < 320; x += 4) { const h = 1 + Math.sin(t * 1.3 + x * 0.07) * 0.9 + Math.sin(t * 0.8 - x * 0.031) * 0.9; if (h > 1.3) l.box(x, 39 - h, 4, 0.5, '#e8fff0', 0.8); }
    if (!s) { for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i * 0.2) % 1; l.box(178.5 + Math.cos(i * 2.4) * 41, 106 + Math.sin(i * 2.4) * 9 - u * 6, 1 - u * 0.5, 1 - u * 0.5, '#d0fff0', 1 - u); } }
    if (s === 1) for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; ripple(l, 178.5, 107, 40 + u * 8, '#c8fff0', 0.5 * (1 - u), 0.33); }
    if (s >= 2) {
      // Everything not fastened down.
      for (let i = 0; i < 60; i++) { const u = (t * (0.3 + chance(i, 1) * 0.3) + chance(i, 2)) % 1; const r = 44 * (1 - u) ** 0.8; const a = chance(i, 3) * 6.28 + t * 2 + u * u * 11; l.box(178.5 + Math.cos(a) * r, 107 + Math.sin(a) * r * 0.35 + u * 4, 1 + (1 - u) * 1.5, 0.5, i % 3 ? '#68b8bc' : '#f0fff4', (1 - u) * 0.9); }
      for (let i = 0; i < 18; i++) { const u = (t * 0.8 + chance(i, 4)) % 1; const x = chance(i, 5) * 320; l.box(x + (178.5 - x) * u * u, 126 - (126 - 108) * u * u, 3, 0.5, '#a8dcd0', 0.7 * Math.sin(u * Math.PI)); }
    }
    const e = t % 24; if (e < 3) { const q = Math.sin((e / 3) * Math.PI); l.box(224, 59, 3, 1.5, '#ffe490', q); l.glow(225, 60, 9, '#ffd060', q * 0.5); }
    fog(l, t, 320, 70, 18, 0.16, 'deep');
  },
  over: (l, t) => fog(l, t + 30, 320, 114, 24, 0.12, 'deep near'),
};
