/** Cousin Wick's room: 320 by 136, and it rings if you stamp. */
import { type Paint, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { hills, sky } from '../art.ts';
import { BONE, BRASS, GREENWARE, IRON, LAGOON, MAHOGANY, WALNUT, boardsIn, corners, door, dust, rug, walls } from './house.ts';

const QUILT: Stuff[] = [STUFF.red, GREENWARE, STUFF.gold, STUFF.purple, STUFF.teal, STUFF.brick];
const METALS: Stuff[] = [BRASS, STUFF.chrome, STUFF.brick, BONE, STUFF.steel];

/** One of the collection, hanging from a point. */
export function bell(p: Paint, x: number, y: number, s: number, stuff: Stuff, kind: number): void {
  if (kind === 0) {
    // Round and riveted, for a bicycle or a boxing match.
    p.oval(x, y + 5 * s, 5.4 * s, 5.2 * s, stuff, (_, __, u, v) => { const [a, b] = [u * 2 - 1, v * 2 - 1]; return 4.4 + (-a * 0.6 - b * 0.8) * 2.4 + (Math.hypot(a + 0.35, b + 0.4) < 0.24 ? 1.6 : 0); }, { ink: true }).oval(x, y + 5 * s, 1.2 * s, 1.2 * s, stuff, 2, { edge: 1 });
  } else if (kind === 1) {
    // A hand bell, with a handle.
    p.box(x - 1, y - 1, 2, 4.4 * s, MAHOGANY, (_, __, u) => 5.4 - u * 2, { ink: true }).fill([x - 5 * s, y + 11 * s, x - 3.6 * s, y + 8 * s, x - 3 * s, y + 4.4 * s, x - 1.4 * s, y + 3 * s, x + 1.4 * s, y + 3 * s, x + 3 * s, y + 4.4 * s, x + 3.6 * s, y + 8 * s, x + 5 * s, y + 11 * s], stuff, (_, __, u, v) => 5.8 - Math.abs(u - 0.3) * 4.6 + (v > 0.84 ? 0.9 : 0), { ink: true, soft: true });
    p.ball(x, y + 11.6 * s, 1.1 * s, 1.1 * s, IRON, { ink: true }, 4);
  } else if (kind === 2) {
    // For a cow. Square shoulders, and a dent.
    p.line([x - 2, y + 2, x - 2, y, x + 2, y, x + 2, y + 2], STUFF.wood, 4, 2).fill([x - 3.2 * s, y + 2, x + 3.2 * s, y + 2, x + 4.8 * s, y + 11 * s, x - 4.8 * s, y + 11 * s], stuff, (a, b, u, v) => 5.2 - u * 2.6 - v * 0.4 + ((a + b) % 11 === 0 ? -0.9 : 0), { ink: true, edge: 1.2 }).box(x - 1, y + 11 * s, 2, 1.6, IRON, 4, { ink: true });
  } else {
    // Straight off somebody's front door, screws and all.
    p.fill([x - 3, y + 1, x - 2, y, x + 2, y, x + 3, y + 1, x + 3, y + 10, x + 2, y + 11, x - 2, y + 11, x - 3, y + 10], stuff, (_, __, u, v) => 5.2 - u * 1.8 - v * 0.8, { ink: true, edge: 1.2 }).oval(x, y + 5.4, 1.9, 1.9, BONE, (_, __, u, v) => 6.6 - (u + v) * 1.4, { ink: true });
    for (const d of [1.4, 9.4]) p.dot(x - 0.25, y + d, STUFF.night, 1);
  }
}

export const wickRoom: Art = {
  air: 'house',
  light: { tint: '#fff0cc', shade: '#94a4cc', rim: '#ffe07c', from: 1, ground: 0.45 },
  lamps: [{ x: 184, y: 46, r: 120, color: '#ffc850', power: 0.45 }],
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#d0d4dc', '#8488cc');
      walls(p, 320, { paper: LAGOON, motif: 'bell', ink: LAGOON, mid: 3, print: 1.2, seed: 31, wood: WALNUT });
      boardsIn(p, 320, 100, WALNUT, 22);
      rug(p, 72, 107, 166, 22, STUFF.purple, BRASS, LAGOON, 9);
      door(p, 8, { words: 'OUT', seed: 51 });
      // The collection.
      p.tone([70, 66, 177, 66, 177, 69.5, 70, 69.5], -1.5).fall(172, 12, 5, 54, -1.4, 0, true);
      p.box(67, 11, 106, 55, WALNUT, (_, __, u, v) => 5 - u * 1.1 - v * 0.8, { ink: true, edge: 1.5 }).box(70, 14, 100, 49, MAHOGANY, (x, y) => 2.6 + (cloud(x / 30, y / 2, 52) > 0.62 ? -0.8 : 0), { edge: -1.4, grain: (_, y) => ((y - 28) % 33 === 0 ? -1.6 : 0) });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
        const [x, y] = [80 + i * 19.4, 16.5 + r * 16];
        p.dot(x, y - 0.5, BRASS, 6);
        // One hook is empty, and there's a card for it.
        if (r === 1 && i === 3) { p.fill([x - 5, y + 2, x + 5, y + 1.6, x + 5.4, y + 9.6, x - 4.6, y + 10], STUFF.paper, 5.4, { ink: true }).text('YOU', x + 0.25, y + 5.9, STUFF.red, 3, { font: 'tiny' }); continue; }
        p.shadow(x + 1.5, y + 7.5, 7, 6, 0.9);
        bell(p, x, y, 0.84, METALS[(i + r * 2) % 5], [3, 0, 1, 3, 2, 0, 3, 2, 0, 1, 1, 3, 0, 2, 3][r * 5 + i]);
        // Each has a little card that says whose it was.
        p.box(x - 5, y + 12, 10, 2.5, BONE, 5.4, { ink: true }).box(x - 4, y + 13, 5 + chance(i, r, 3) * 3, 0.5, STUFF.night, 2);
      }
      // A window onto the hill.
      p.box(233, 11, 62, 46, WALNUT, 4.4, { ink: true, edge: 1.4 }).box(237, 15, 54, 38, STUFF.night, 0);
      const out = new (p.constructor as new (w: number, h: number) => Paint)(53, 37);
      sky(out, 53, 32, { stars: 3, moon: [39, 10, 5], clouds: 1 });
      hills(out, 53, 34, ['#0b0c26', '#101232', '#16193e', '#1e224c', '#2a3060', '#3c4476', '#565f90', '#7c86b0'], 12, 5, 4);
      p.paste(new Uint32Array(out.finish().buffer), out.w, 237.5, 15.5);
      const bars = (x: number, y: number, w: number, h: number) => { const q = new (p.constructor as new (w: number, h: number) => Paint)(w, h); q.air('#d0d4dc', '#8488cc').box(0, 0, w, h, WALNUT, 4, { edge: 1.4 }); p.paste(new Uint32Array(q.finish().buffer), q.w, x, y); };
      bars(263, 15, 2, 38); bars(237, 33, 54, 2);
      p.box(229, 55, 70, 4, WALNUT, (_, __, ___, v) => 5.6 - v * 3, { ink: true, edge: 1 }).fall(229, 59, 70, 4, -1.6);
      for (const s of [-1, 1]) { const x = 264 + s * 33; p.fill([x - 5, 9, x + 5, 9, x + 6 + s * 2, 40, x + 3 + s * 3, 62, x - 5 + s * 2, 60, x - 4, 36], STUFF.gold, (a, _, u, v) => 4.6 - v * 1.6 + (a % 7 === 0 ? -1.6 : a % 7 === 2 ? 0.9 : 0) - u * 0.8, { ink: true }); }
      p.box(224, 7.5, 80, 2, BRASS, 5, { ink: true, edge: 1 }); for (const x of [224, 304]) p.ball(x, 8.5, 2, 2, BRASS, { ink: true }, 4.4);
      // The bed. Under it, more bells.
      p.shadow(260, 105, 54, 4, 3);
      p.box(206, 63, 6, 42, MAHOGANY, (_, __, u) => 5.4 - u * 2.6, { ink: true }).ball(209, 60.6, 3.6, 3.2, BRASS, { ink: true }, 4.2).box(304, 72, 6, 33, MAHOGANY, (_, __, u) => 5.4 - u * 2.6, { ink: true }).ball(307, 69.6, 3.6, 3.2, BRASS, { ink: true }, 4.2);
      p.box(212, 98, 92, 4, MAHOGANY, 4, { ink: true, edge: 1.2 }).box(212, 102, 92, 2.5, STUFF.night, 0.6);
      p.box(212, 79, 92, 19, BONE, 4.4, { ink: true });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
        const [x, y, c] = [217 + i * 9.6, 79.5 + r * 6.2, QUILT[Math.floor(chance(i, r, 53) * 6)]];
        p.box(x, y, 9.6, 6.2, c, (a, b, u, v) => 4.4 - r * 0.7 - v * 0.6 + [((a + b) % 6 < 3 ? 0.7 : 0), (a % 5 < 2 ? 0.7 : 0), ((a >> 1) + (b >> 1)) % 2 * 0.8][(i + r) % 3] - (u < 0.06 || v < 0.1 ? 1.4 : 0), {});
      }
      p.fall(212, 79, 92, 3, 1, 0);
      p.fill([213, 79, 215, 72, 222, 70.5, 236, 71, 242, 74, 241, 79.5, 228, 81, 214, 81], BONE, (x, y, u, v) => 5.9 - u * 1 - v * 1.8 + (cloud(x / 9, y / 4, 6) > 0.62 ? -0.8 : 0), { soft: true, ink: true, edge: 1 });
      // A jumper in progress, with bells where the buttons go.
      for (const [x, c, k] of [[226, BRASS, 2], [240, STUFF.chrome, 0], [256, BRASS, 1], [275, STUFF.brick, 0]] as const) bell(p, x, 94.5, 0.7, c, k);
      // DO, and then whatever comes to mind.
      p.tone([197, 43, 216, 43, 216, 45, 197, 45], -1.3).line([200, 30, 205.5, 25, 211, 30], IRON, 5).box(196, 29.5, 19, 14, BONE, (_, __, u, v) => 5.6 - u * 0.8 - v * 0.8, { ink: true, edge: 1.2 }).text('DO', 205.75, 36.5, STUFF.red, 3.4, { font: 'big' });
      // His lamp is a bell as well.
      p.line([184, 0, 184, 37], IRON, (_, y) => (y % 4 < 2 ? 4 : 2), 2).fill([174.5, 48, 177, 44, 178.4, 39.5, 181.5, 37, 186.5, 37, 189.6, 39.5, 191, 44, 193.5, 48], BRASS, (_, __, u, v) => 5.8 - Math.abs(u - 0.3) * 4 - v * 0.4, { ink: true, soft: true, edge: 1 }).oval(184, 48.2, 9.4, 1.6, STUFF.lamp, 6.4, { glows: true }).ball(184, 49.8, 2.6, 2.6, STUFF.lamp, { glows: true }, 6);
      p.lamp(184, 50, 104, '#ffc448', 0.78, 1, 2).lamp(184, 50, 32, '#ffe8a8', 0.4, 1, 1).lamp(184, 112, 96, '#ffb23c', 0.55, 0.28, 1.4).lamp(262, 38, 44, '#6c88e0', 0.28);
      corners(p, 320, 0.5);
    },
  }],
  live: (l, t) => {
    l.glow(184, 50, 34, '#ffc850', 0.18 + 0.06 * drift(t * 4, 2));
    // Every so often one of them catches the light, or thinks about it.
    const n = Math.floor(t * 0.7);
    const u = (t * 0.7) % 1;
    const [i, r] = [Math.floor(chance(n, 1, 9) * 5), Math.floor(chance(n, 2, 9) * 3)];
    if (u < 0.3 && !(r === 1 && i === 3)) {
      const [x, y] = [78 + i * 19.4, 21 + r * 16];
      const s = Math.sin((u / 0.3) * Math.PI) * 2.5;
      l.line(x - s, y, x + s, y, '#fffbe0', 0.9).line(x, y - s, x, y + s, '#fffbe0', 0.9);
    }
    dust(l, t, 130, 20, 110, 84, 14);
  },
};
