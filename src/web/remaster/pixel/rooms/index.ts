/** Every place in the Drive-In, by the id of its room. */
import { ROOMS } from './sizes.ts';
import { Paint, S } from '../paint.ts';
import type { Art } from './art.ts';
import { behind } from './behind.ts';
import { boothArt } from './booth.ts';
import { bedroom, dark, eyes, glare, highway, kitchen, ride, white } from './endings.ts';
import { gate } from './gate.ts';
import { lot } from './lot.ts';
import { playground } from './playground.ts';
import { restroom } from './restroom.ts';
import { snackBar } from './snackbar.ts';
import { title } from './title.ts';
import { tomb } from './tomb.ts';

export const arts: Record<string, Art> = {
  lot, gate, snackBar, restroom, booth: boothArt, playground, behind, tomb, title,
  dark, white, eyes, ride, bedroom, highway, kitchen, glare1: glare(0.12), glare2: glare(0.35), glare3: glare(0.6), glare4: glare(0.85),
};

/** How much room an object's painting gets around its box. */
const ROUND = 26;
/** One object of a place, painted on a sheet of its own, under the same lamps as the wall behind it. */
export function painted(art: Art, near: Paint, id: string, state: number, [x, y, w, h]: readonly number[]): { p: Paint; x: number; y: number } | null {
  const paint = art.objects?.[id];
  if (!paint) return null;
  const [l, t] = [x - ROUND, Math.max(0, y - ROUND)];
  const p = new Paint(w + ROUND * 2, Math.min(136, y + h + ROUND) - t, l, t).airOf(near);
  paint(p, state);
  return { p: p.lampsOf(near), x: l, y: t };
}

/** A whole place as one picture, seen from some point: for tests and previews. */
export function composed(id: string, from = 0, wide = 320, states: Record<string, number> = {}, width = 320): { w: number; h: number; data: Uint8ClampedArray } {
  const art = arts[id];
  const [w, h] = [wide * S, 136 * S];
  const data = new Uint8ClampedArray(w * h * 4);
  const lay = (p: Paint, x: number, y: number) => {
    const d = p.finish();
    for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) {
      const [X, Y] = [a + x, b + y];
      if (X < 0 || Y < 0 || X >= w || Y >= h || !d[(b * p.w + a) * 4 + 3]) continue;
      data.set(d.subarray((b * p.w + a) * 4, (b * p.w + a) * 4 + 4), (Y * w + X) * 4);
    }
  };
  for (const { depth, paint } of art.layers) {
    const across = Math.ceil(wide + (width - wide) * depth);
    const p = new Paint(across, 136);
    paint(p, across);
    lay(p, -Math.round(from * depth * S), 0);
    if (depth === 1) for (const [o, n] of Object.entries(states)) { const s = painted(art, p, o, n, ROOMS[id]?.[o] ?? [0, 0, width, 136]); if (s) lay(s.p, Math.round((s.x - from) * S), s.y * S); }
  }
  return { w, h, data };
}
