/** What rooms with a roof share. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../paint.ts';
import { gravel, sky } from './art.ts';

/** A floor of tiles that runs away from us, toward a point above the middle. */
export function floor(p: Paint, ground: number, light: Stuff, dark: Stuff, cell = 22, seed = 3): void {
  const rows = [0, 4.5, 10.5, 18.5, 29.5, 45, 64].map((y) => ground + y);
  const at = (x: number, y: number) => 160 + (x - 160) * (0.74 + ((y - ground) / 48) * 0.5);
  p.box(0, ground, 320, 136 - ground, light, 0.6);
  for (let r = 0; r < rows.length - 1; r++) for (let i = -5; i < 21; i++) {
    const [y1, y2] = [rows[r], Math.min(140, rows[r + 1])];
    const pts = [at(i * cell, y1) + 0.25, y1 + 0.25, at((i + 1) * cell, y1) - 0.25, y1 + 0.25, at((i + 1) * cell, y2) - 0.25, y2 - 0.25, at(i * cell, y2) + 0.25, y2 - 0.25];
    const own = (chance(i, r, seed) - 0.5) * 0.9;
    const worn = chance(i, r, seed + 1);
    p.fill(pts, (i + r) % 2 ? dark : light, (x, y, _u, v) => 4.3 + own - v * 0.5 + (worn > 0.8 && cloud(x / 7, y / 3, r * 9 + i) > 0.55 ? -1.2 : 0) + (chance(x, y, seed) > 0.985 ? -1.4 : 0), { edge: 0.7 });
    // A corner has gone.
    if (worn < 0.08) p.fill([pts[0], pts[1], pts[0] + 4, pts[1], pts[0] + 1, pts[1] + 2], STUFF.night, 2);
  }
}

/** The way back to the lot, with the night standing in it. */
export function wayOut(p: Paint, x: number, y: number, frame: Stuff, words = 'OUT'): void {
  const inner = [x + 4, y + 4, 32, 100 - y] as const;
  p.box(x, y, 40, 104 - y, frame, (_, __, u) => 4.6 - u * 1.4, { edge: 1.3, ink: true });
  // A piece of outside, on its own sheet.
  const out = new (p.constructor as new (w: number, h: number, x: number, y: number) => Paint)(inner[2], inner[3], 0, 0);
  sky(out, inner[2], 50, { stars: 1.6, clouds: 1 });
  for (let a = 0; a < 32; a += 0.5) { const h = 47 - 5 * cloud(a / 7, 2, 5) - 2 * cloud(a / 1.6, 3, 5); out.box(a, h, 0.5, 30, ['#090b22', '#0d122e', '#121a3a', '#192644', '#22344e', '#2f4858', '#446462', '#6a8a70'], (_, __, ___, v) => 3.4 - v * 4); }
  out.air('#c0bcf0', '#8a84d4');
  gravel(out, inner[2], 52);
  const d = out.finish();
  p.paste(new Uint32Array(d.buffer), out.w, inner[0], inner[1]);
  for (const k of [0, 31]) p.box(inner[0] + k, inner[1], 1, inner[3], frame, 0.6);
  p.box(inner[0], inner[1], 32, 1, frame, 0.6).box(x + 2, 102.5, 36, 2, STUFF.steel, 4.6, { edge: 1 });
  // Lit, in case of anything.
  p.box(x + 6, y - 12, 28, 9.5, STUFF.night, 1.6, { edge: 1.4, ink: true }).box(x + 7.5, y - 10.5, 25, 6.5, ['#3a1420', '#5e1c28'], 3).text(words, x + 20, y - 7.5, ['#ff9a50', '#ffd080'], 6, { glows: true });
  p.lamp(x + 20, y - 7, 24, '#ff7a3c', 0.5);
}

/** Tubes in the ceiling. */
export function tube(p: Paint, x: number, y: number, w: number, color: Stuff = ['#d8e8d0', '#f4ffe8', '#ffffff']): void {
  p.box(x - 2, y - 2, w + 4, 2.5, STUFF.steel, 4.6, { edge: 1, ink: true }).box(x, y + 0.5, w, 2, color, (_, b) => 5 + (b & 1) * 2, { glows: true });
  for (const k of [x - 1.5, x + w]) p.box(k, y, 1.5, 3, STUFF.steel, 3);
}
/** A nail head, a screw, a knob. */
export const stud = (p: Paint, x: number, y: number, stuff: Stuff = STUFF.steel) => void p.dot(x, y, stuff, 6).dot(x + 0.5, y, stuff, 4).dot(x, y + 0.5, stuff, 3).dot(x + 0.5, y + 0.5, stuff, 1);
export { S };
