/** The top of the lighthouse: 320 by 136, with windows all the way around. */
import { type Paint, S, STUFF, chance, cloud, rough } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Light } from '../../../roto/figure.ts';
import type { Art } from '../art.ts';
import { BARN, BRASS, ICE, IRON, MUD, NAVY, PAPER, POOL, SHELL, WHITEWASH, decking, fog, harborSky, mudflats } from './town.ts';

const ALOFT: Light = { tint: '#c4dcea', shade: '#6474b0', rim: '#c8fff0', from: 1, ground: 0.5 };
const RAIN = ['#4a2c1c', '#7c4c20', '#b07c24', '#dca830', '#f6cc44', '#fee47c', '#fff6b8', '#ffffff'];
/** A beehive of glass: rings of prisms around a place for something bright. */
function lens(p: Paint, lit: boolean): void {
  const wide = [18, 24, 28, 30, 31, 31, 30, 28, 24, 18];
  p.fill([150, 6, 172, 6, 176, 10, 178, 14, 144, 14, 146, 10], BRASS, (_, __, u) => 5.8 - u * 3, { ink: true, edge: 1 });
  for (let r = 0; r < 10; r++) {
    const [w, y] = [wide[r], 14 + r * 7.2]; const next = wide[Math.min(9, r + 1)];
    const pts = [161 - w, y, 161 + w, y, 161 + (w + next) / 2, y + 7, 161 - (w + next) / 2, y + 7];
    p.fill(pts, lit ? STUFF.lamp : ICE, (x, yy, u, v) => (lit ? 7.4 - Math.abs(u - 0.5) * 3.4 : 3 + Math.exp(-(((u - 0.22) / 0.1) ** 2)) * 3.4 + Math.exp(-(((u - 0.8) / 0.06) ** 2)) * 1.6 - u * 0.8 + (((x + (r % 2) * 5) % 12) < 1 ? -1.3 : 0)) + (r < 4 ? 1 - v * 2 : r > 5 ? v * 2 - 1 : 0) + (cloud(x / 3, yy / 9, 3) - 0.5), { ink: true, glows: true });
    if (r) p.box(161 - w - 0.5, y - 0.5, w * 2 + 1, 1.5, BRASS, (_, __, u) => 5.4 - Math.abs(u - 0.25) * 4, { glows: lit });
  }
  for (const d of [-1, -0.36, 0.36, 1]) p.line([161 + d * 17, 14, 161 + d * 30, 42, 161 + d * 30, 58, 161 + d * 17, 86], BRASS, d < 0 ? 5 : 3, 2, { soft: true, glows: lit });
  // The bull's-eye, and what ought to be in it.
  p.oval(161, 50, 13, 13, BRASS, (_, __, u, v) => 6.4 - (u + v) * 2, { ink: true, glows: lit }).oval(161, 50, 11, 11, lit ? STUFF.lamp : STUFF.night, (x, y, u, v) => (lit ? 8 - Math.hypot(u - 0.5, v - 0.5) * 2 : 1 + Math.hypot(u - 0.5, v - 0.5) * 2), { glows: true, ink: true });
  if (!lit) { for (const r of [9, 7]) { const pts: number[] = []; for (let a = 0; a <= 24; a++) pts.push(161 + Math.cos(a * 0.2618) * r, 50 + Math.sin(a * 0.2618) * r); p.line(pts, ICE, 2.2, 1, { glows: true }); } p.box(158.5, 53, 5, 7, BRASS, (_, b, u) => 5 - u * 3 - (b % 3 ? 0 : 1), { ink: true }).box(160, 50, 2, 3, IRON, 3, { ink: true }).line([153, 45, 156, 41.6, 160, 40.4], ICE, 6, 2, { soft: true, glows: true }); }
  p.fill([143, 86, 179, 86, 184, 91, 138, 91], BRASS, (_, __, u) => 6 - u * 3, { ink: true, edge: 1 });
}
const stand = (p: Paint) => {
  p.shadow(161, 106, 36, 3, 2.6).fill([133, 91, 189, 91, 186, 96, 183, 105, 139, 105, 136, 96], BRASS, (_, __, u, v) => 5 - Math.abs(u - 0.28) * 3.4 - v * 0.8, { ink: true, edge: 1.3, grain: rough(0.5, 2) }).box(130, 89, 62, 3.5, BRASS, (_, __, u) => 6.4 - u * 2.6, { ink: true, edge: 1 }).box(148, 96, 26, 6, IRON, 4, { ink: true, edge: 1 }).text('KEEP LIT', 161.25, 99.25, BRASS, 6, { font: 'tiny' });
  for (const x of [141, 181]) p.oval(x, 99, 1.4, 1.4, IRON, 5, { ink: true });
};

export const lightRoom: Art = {
  air: 'lighthouse', light: ALOFT, lamps: [{ x: 264, y: 30, r: 60, color: '#90d0e0', power: 0.2 }],
  layers: [
    { depth: 0.5, paint: (p, w) => harborSky(p, w, 74, { stars: 1.6, moon: [64, 20], seed: 31 }) },
    { depth: 1, paint: (p) => {
      // The harbor from up here. Everybody's lamps are on, and nobody is looking out.
      mudflats(p, 320, 56, 82, { moon: 64, seed: 21, far: 0 });
      p.box(0, 55.5, 320, 1, POOL, 7, { glows: true }).box(0, 55.5, 320, 0.5, SHELL, 7, { glows: true, holes: (x) => cloud(x / 30, 1, 4) < 0.4 });
      for (let i = 0; i < 15; i++) { const [x, h] = [6 + i * 7.6, 6 + chance(i, 1, 5) * 6]; const w = 6 + chance(i, 2, 5) * 4; p.box(x, 70 - h, w, h + 4, NAVY, (_, __, u) => 1.8 - u, { ink: true }).fill([x - 1, 70 - h, x + w / 2, 66 - h, x + w + 1, 70 - h], NAVY, 2.6, { ink: true }); if (chance(i, 3, 5) > 0.2) p.box(x + 1.5, 72 - h, 1.5, 2, STUFF.lamp, 5.6, { glows: true }); if (chance(i, 4, 5) > 0.5) p.box(x + w - 3, 73 - h, 1.5, 2, STUFF.lamp, 4.6, { glows: true }); }
      p.line([118, 73, 150, 74], IRON, 1, 2); for (let x = 120; x < 150; x += 5) p.line([x, 73, x, 77], IRON, 1, 1);
      // Something out past the mud, with a chain on it, where the sea stands waiting.
      p.line([270, 62, 270, 20], IRON, 4.6, 1); for (let y = 21; y < 62; y += 3) p.dot(270, y, STUFF.chrome, 6, true);
      // Iron, with the glass in it, in squares.
      p.air('#c8d8e8', '#5c68a8');
      for (const x of [0, 62, 125, 197, 252, 314]) p.box(x, 0, 6, 82, BARN, (_, __, u) => 5.4 - u * 3.6, { ink: true, grain: rough(0.9, 3) });
      for (const y of [36]) p.box(0, y, 320, 2, BARN, (_, __, ___, v) => 5 - v * 3, { ink: true });
      for (const x of [0, 62, 125, 197, 252, 314]) { p.box(x, 0, 6, 82, BARN, (_, __, u) => 5.4 - u * 3.6, { grain: rough(0.9, 3) }); for (const y of [37, 76]) p.oval(x + 3, y, 2, 2, IRON, (_, __, u, v) => 6 - u * 2 - v * 2, { ink: true }); }
      for (const [a, b] of [[14, 30], [80, 30], [206, 30], [264, 28], [16, 70], [212, 68], [268, 70]]) p.line([a, b, a + 12, b - 20], ICE, 5, 1, { glows: true }).line([a + 4, b, a + 14, b - 17], ICE, 4, 2, { glows: true });
      p.box(0, 0, 320, 7, BARN, (_, __, ___, v) => 4.6 - v * 3, { ink: true, grain: rough(0.9, 4) }).fall(0, 7, 320, 4, -1, 0); for (let x = 12; x < 320; x += 24) p.oval(x, 3.4, 1.4, 1.4, IRON, 5, { ink: true });
      // The wall: stone, whitewashed every spring by whoever's turn it is.
      p.box(0, 80, 320, 24, WHITEWASH, (x, y, _, v) => { const r = Math.floor((y - 160) / 16); const f = (x + r * 23) % 46; return 4.6 - v * 1.2 + (chance(Math.floor((x + r * 23) / 46), r, 3) - 0.5) * 0.9 + ((y - 160) % 16 === 0 || f === 0 ? -1.6 : (y - 160) % 16 === 1 || f === 1 ? 0.9 : 0); }, { grain: rough(0.8, 2) }).wear(0, 80, 320, 24, -1, 18, 6, 0.4).box(0, 77, 320, 4, WHITEWASH, (_, __, ___, v) => 6.6 - v * 3, { ink: true }).fall(0, 81, 320, 3.5, -1.5, 0);
      decking(p, 320, 103, ['#0e1220', '#1a2032', '#2a3244', '#3e4656', '#566068', '#747c7c', '#9ca098', '#d0d0bc'], { seed: 7, mid: 3.9 });
      for (let i = 0; i < 9; i++) p.fall(i * 38 + 8, 116 + (i % 3) * 6, 26, 2, -0.8, 0);
      // The way down.
      p.fill([12, 106, 62, 106, 66, 116, 6, 116], STUFF.night, 0.4, { ink: true }).fill([8, 104, 66, 104, 66, 106, 8, 106], IRON, 5, { ink: true, edge: 1 });
      p.fill([10, 104, 12, 84, 62, 84, 64, 104], BARN, (_, __, u, v) => 4 - u * 1.2 - v, { ink: true, edge: 1.4, grain: rough(1, 4) }).oval(37, 92, 4, 3, IRON, 5, { ink: true }).oval(37, 92.4, 2.4, 1.6, BARN, 2);
      for (const x of [20, 46]) p.line([x, 76, x, 114], STUFF.chrome, 0, 5).line([x, 76, x, 114], STUFF.chrome, 5.4, 3); for (const y of [82, 91, 100, 109]) p.box(20, y, 26, 2, STUFF.chrome, (_, __, ___, v) => 6.4 - v * 3, { ink: true }); for (const x of [20, 46]) p.oval(x, 75.6, 2, 1.6, STUFF.chrome, 6, { ink: true });
      // A coat on a peg, still dripping. It hasn't rained since Sunday either.
      p.box(75, 39, 10, 2, IRON, 5, { ink: true }).fill([73, 46, 76, 42, 82, 42, 86, 46, 89, 62, 91, 79, 68, 79, 70, 60], RAIN, (x, y, u, v) => 5.4 - u * 2.2 + Math.sin(x * 0.55 + y * 0.05) * 0.9 - v * 0.5, { ink: true, edge: 1 }).fill([75, 45, 76, 40, 79, 38.4, 82, 40, 83.4, 45, 79, 47], RAIN, (_, __, u) => 5 - u * 1.8, { ink: true, edge: 1 }).oval(79, 43.6, 2.6, 2.4, STUFF.night, 1).line([79.5, 47, 79.5, 79], RAIN, 2, 1); for (const y of [51, 58, 65, 72]) p.box(77, y, 1.5, 1.5, IRON, 5, { ink: true }); p.box(82, 62, 5, 1, RAIN, 2).box(71, 62, 4, 1, RAIN, 2).oval(80, 105, 10, 1.6, POOL, 4, { glows: true });
      // The log. Every line says the same thing, until Sunday.
      p.fill([222, 77, 226, 68, 260, 68, 264, 77], STUFF.wood, 4, { ink: true, edge: 1.3 }).fill([225, 75, 228, 66, 235, 65, 243, 67, 243, 76], PAPER, (_, __, u) => 6 - u * 1.4, { ink: true }).fill([261, 75, 258, 66, 251, 65, 243, 67, 243, 76], PAPER, (_, __, u) => 5 + u, { ink: true }); for (let k = 0; k < 3; k++) p.box(229 - k * 0.5, 68 + k * 2, 11, 0.5, NAVY, 2).box(246, 68 + k * 2, k > 1 ? 5 : 11, 0.5, NAVY, 2);
      // A telescope, pointed at the one thing worth looking at.
      p.shadow(290, 107, 18, 2.4, 2); for (const [a, b] of [[278, 107], [303, 107], [290, 104]]) p.line([a, b, 290, 75], STUFF.wood, 0, 5).line([a, b, 290, 75], STUFF.wood, a < 285 ? 5.4 : 3.6, 3); p.box(283, 90, 14, 1, BRASS, 5); p.ball(290, 74, 3.4, 3.4, IRON, { ink: true }, 4);
      const tube = (a: number, b: number, w: number, c: readonly string[]) => { const at = (k: number, d: number) => [266 + k * 42 + d * 0.38, 76 - k * 20 + d]; p.fill([...at(a, -w), ...at(b, -w), ...at(b, w), ...at(a, w)], c, (_, __, ___, v) => 6.6 - v * 4.4, { ink: true }); };
      tube(0, 0.3, 2.4, BRASS); tube(0.28, 0.66, 3.4, BARN); tube(0.66, 1, 4.4, BRASS); tube(0.28, 0.33, 4, BRASS); tube(0.96, 1, 5.2, BRASS); tube(-0.05, 0, 3, IRON);
      stand(p); lens(p, false);
      p.lamp(64, 110, 60, '#90c8e0', 0.35, 0.35, 1.3); p.wash('#040a1c', (x, y) => 0.5 * Math.max(0, (y - 116) / 30) + 0.35 * Math.max(0, 1 - Math.min(x, 320 - x) / 40)); void [MUD, S];
    } },
  ],
  objects: { glare: (p) => { lens(p, true); p.lamp(161, 50, 130, '#ffe8a0', 0.9, 1, 1.4); } },
  live: (l, t, on) => {
    for (let i = 0; i < 8; i++) if (drift(t * 1.4, i * 3) > 0.5) l.dot(10 + i * 13, 65 + (i % 3) * 2, '#ffe490', 0.9, 1);
    if (on.glare) {
      l.glow(161, 50, 70, '#fff0b0', 0.5).glow(161, 50, 26, '#ffffff', 0.9);
      const a = t * 0.9; const s = Math.sin(a); const open = Math.abs(Math.cos(a));
      // Once around, and the whole harbor has a shadow.
      for (const d of [-1, 1]) { const to = 161 + d * s * 230; l.beam(161, 44, 161, 56, to, 64 + open * 26, to, 20 - open * 20, '#fff4c0', 0.34 + 0.2 * (1 - open)); }
      if (Math.cos(a) > 0.97) l.box(0, 0, 320, 136, '#fffbe0', (Math.cos(a) - 0.97) * 9);
    } else {
      const g = Math.sin(t * 0.7); if (g > 0.8) l.glow(150 + g * 4, 34, 5, '#e8fff8', (g - 0.8) * 3);
      const d = (t * 1.3) % 1; l.box(77, 79 + d * 24, 0.5, 1, '#a8dcd8', 0.8);
    }
  },
  over: (l, t, on) => { if (on.glare) l.glow(161, 60, 190, '#ffe9a8', 0.16 + 0.05 * Math.sin(t * 0.9)); else fog(l, t, 320, 70, 14, 0.1, 'loft'); },
};
